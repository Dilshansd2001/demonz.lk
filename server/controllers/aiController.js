import cloudinary from '../config/cloudinary.js'

const GEMINI_IMAGE_MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-image-preview'
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_IMAGE_MODEL}:generateContent`

function hasCloudinaryConfig() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  )
}

function parseDataUrl(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') {
    return null
  }

  const match = dataUrl.match(/^data:(.+);base64,(.+)$/)
  if (!match) {
    return null
  }

  return {
    mimeType: match[1],
    data: match[2],
  }
}

function buildPrompt({ modelType, shirtColor, side, fit, placement }) {
  const placementHint = placement
    ? `Use the uploaded artwork placement as reference. Placement data: center offset x ${Number(placement.x || 0).toFixed(3)}, y ${Number(placement.y || 0).toFixed(3)}, width ratio ${Number(placement.widthRatio || 0).toFixed(3)}, height ratio ${Number(placement.heightRatio || 0).toFixed(3)}, rotation ${Number(placement.rotation || 0).toFixed(3)} radians.`
    : 'Center the artwork naturally on the shirt while preserving the original layout.'

  return [
    `Create a realistic premium fashion mockup of a Sri Lankan young ${modelType} model wearing a ${shirtColor} ${fit} streetwear t-shirt.`,
    `Place the uploaded artwork/design exactly on the ${side} side of the t-shirt.`,
    'Important:',
    '- Do not change the uploaded artwork.',
    '- Preserve the exact text, logo, colors, shape, and layout.',
    '- Do not redesign or recreate the logo.',
    '- The artwork must appear printed on the fabric naturally.',
    `- Match the same placement, size, and direction from the uploaded design preview. ${placementHint}`,
    '- Add realistic fabric folds, shadows, lighting, and perspective.',
    '- Premium DEMONZ.LK urban streetwear aesthetic.',
    '- Dark studio background.',
    '- High-quality product photography look.',
    '- Use the blank model reference image only as the garment pose and framing reference.',
    '- Return a single polished image.',
  ].join('\n')
}

async function generateMockupImage({ designImage, modelImage, prompt }) {
  const response = await fetch(GEMINI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': process.env.GEMINI_API_KEY || '',
    },
    body: JSON.stringify({
      contents: [{
        role: 'user',
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: designImage.mimeType,
              data: designImage.data,
            },
          },
          {
            inlineData: {
              mimeType: modelImage.mimeType,
              data: modelImage.data,
            },
          },
        ],
      }],
      generationConfig: {
        responseModalities: ['Image'],
        imageConfig: {
          aspectRatio: '3:4',
        },
      },
    }),
  })

  const payload = await response.json()

  if (!response.ok) {
    const message = payload?.error?.message || payload?.message || 'Gemini image generation failed.'
    throw new Error(message)
  }

  const parts = payload?.candidates?.[0]?.content?.parts || []
  const imagePart = parts.find((part) => part.inlineData?.data || part.inline_data?.data)
  const imageData = imagePart?.inlineData?.data || imagePart?.inline_data?.data

  if (!imageData) {
    throw new Error('Gemini did not return an image.')
  }

  return imageData
}

function mapGeminiError(err) {
  const rawMessage = err?.message || 'Gemini image generation failed.'
  const normalized = rawMessage.toLowerCase()

  if (normalized.includes('quota exceeded') || normalized.includes('rate limit') || normalized.includes('resource exhausted')) {
    return {
      status: 429,
      message: 'Gemini image quota is exhausted for this API key. Add billing, use a higher quota project, or wait before trying again.',
      details: rawMessage,
      code: 'GEMINI_QUOTA_EXCEEDED',
    }
  }

  return {
    status: 500,
    message: rawMessage,
    details: rawMessage,
    code: 'GEMINI_GENERATION_FAILED',
  }
}

async function uploadGeneratedMockup(imageData, side, modelType) {
  if (!hasCloudinaryConfig()) {
    return {
      url: `data:image/png;base64,${imageData}`,
      publicId: null,
      storage: 'inline',
    }
  }

  const uploadResult = await cloudinary.uploader.upload(`data:image/png;base64,${imageData}`, {
    folder: 'demonz/ai-mockups',
    public_id: `mockup-${modelType}-${side}-${Date.now()}`,
    resource_type: 'image',
  })

  return {
    url: uploadResult.secure_url,
    publicId: uploadResult.public_id,
    storage: 'cloudinary',
  }
}

export const generateGeminiMockup = async (req, res) => {
  try {
    const {
      designImage,
      baseModelImages,
      shirtColor = 'Black',
      side = 'front',
      modelType = 'male',
      fit = 'oversized',
      placement,
    } = req.body

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        message: 'Missing GEMINI_API_KEY on the server. Add it to server/.env and restart the backend.',
      })
    }

    const parsedDesignImage = parseDataUrl(designImage)
    if (!parsedDesignImage) {
      return res.status(400).json({ message: 'A valid designImage data URL is required.' })
    }

    const requestedSides = side === 'both' ? ['front', 'back'] : [side]
    const mockups = []

    for (const currentSide of requestedSides) {
      const modelImageSource = baseModelImages?.[currentSide]
      const parsedModelImage = parseDataUrl(modelImageSource)

      if (!parsedModelImage) {
        return res.status(400).json({ message: `A valid base model image is required for ${currentSide}.` })
      }

      const prompt = buildPrompt({
        modelType,
        shirtColor,
        side: currentSide,
        fit,
        placement: placement?.[currentSide] || placement || null,
      })

      const imageData = await generateMockupImage({
        designImage: parsedDesignImage,
        modelImage: parsedModelImage,
        prompt,
      })

      const uploaded = await uploadGeneratedMockup(imageData, currentSide, modelType)
      mockups.push({
        side: currentSide,
        modelType,
        fit,
        shirtColor,
        source: 'gemini',
        ...uploaded,
      })
    }

    res.json({ mockups, model: GEMINI_IMAGE_MODEL })
  } catch (err) {
    const mapped = mapGeminiError(err)
    res.status(mapped.status).json({
      message: mapped.message,
      details: mapped.details,
      code: mapped.code,
    })
  }
}

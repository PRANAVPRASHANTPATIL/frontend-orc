export async function POST(request) {
  try {
    const { imageUrl } = await request.json();
    
    if (!imageUrl) {
      return Response.json({ error: "Image URL is required" }, { status: 400 });
    }

    // Google Vision API configuration
    const visionApiKey = process.env.GOOGLE_VISION_API_KEY;
    const visionEndpoint = `https://vision.googleapis.com/v1/images:annotate?key=${visionApiKey}`;

    // Prepare the request for Google Vision API
    const visionRequest = {
      requests: [
        {
          image: {
            source: {
              imageUri: imageUrl
            }
          },
          features: [
            {
              type: "TEXT_DETECTION",
              maxResults: 1
            }
          ]
        }
      ]
    };

    // Call Google Vision API
    const visionResponse = await fetch(visionEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(visionRequest)
    });

    if (!visionResponse.ok) {
      throw new Error(`Vision API error: ${visionResponse.statusText}`);
    }

    const visionResult = await visionResponse.json();
    
    if (!visionResult.responses || !visionResult.responses[0]) {
      throw new Error('No response from Vision API');
    }

    const response = visionResult.responses[0];
    
    if (response.error) {
      throw new Error(`Vision API error: ${response.error.message}`);
    }

    const extractedText = response.fullTextAnnotation?.text || '';

    // Simple NLP processing to extract medication information
    const medications = extractMedicationsFromText(extractedText);
    const doctorName = extractDoctorName(extractedText);

    return Response.json({
      text: extractedText,
      medications: medications,
      doctorName: doctorName,
      success: true
    });

  } catch (error) {
    console.error('OCR processing error:', error);
    return Response.json({ 
      error: error.message || "Failed to process image",
      success: false 
    }, { status: 500 });
  }
}

function extractMedicationsFromText(text) {
  const medications = [];
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  // Common medication patterns
  const medicationPatterns = [
    /^(\d+\.?\s*)?([A-Za-z][A-Za-z\s\-]+)[\s\-]*(\d+\s*mg|\d+\s*ml|\d+\s*g|\d+\s*tablets?|\d+\s*caps?|\d+\s*drops?)/i,
    /^([A-Za-z][A-Za-z\s\-]+)[\s\-]*(\d+\s*mg|\d+\s*ml|\d+\s*g)/i
  ];

  // Frequency patterns
  const frequencyPatterns = [
    /(\d+\s*times?\s*(daily|per\s*day|a\s*day))/i,
    /(once|twice|thrice)\s*(daily|per\s*day|a\s*day)/i,
    /(morning|evening|night|bedtime|before\s*meals?|after\s*meals?)/i,
    /(\d+\s*times?\s*a?\s*day)/i,
    /(every\s*\d+\s*hours?)/i,
    /(bid|tid|qid|qd|od)/i
  ];

  // Duration patterns
  const durationPatterns = [
    /for\s*(\d+\s*(days?|weeks?|months?))/i,
    /(\d+\s*(days?|weeks?|months?))/i,
    /(continue\s*for|take\s*for)\s*(\d+\s*(days?|weeks?|months?))/i
  ];

  let currentMedication = null;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Try to match medication patterns
    for (const pattern of medicationPatterns) {
      const match = line.match(pattern);
      if (match) {
        if (currentMedication) {
          medications.push(currentMedication);
        }
        
        currentMedication = {
          name: match[2] ? match[2].trim() : '',
          dosage: match[3] ? match[3].trim() : '',
          frequency: '',
          duration: '',
          instructions: ''
        };
        break;
      }
    }
    
    // If we have a current medication, look for additional info
    if (currentMedication) {
      // Check for frequency
      for (const pattern of frequencyPatterns) {
        const match = line.match(pattern);
        if (match && !currentMedication.frequency) {
          currentMedication.frequency = match[0].trim();
          break;
        }
      }
      
      // Check for duration
      for (const pattern of durationPatterns) {
        const match = line.match(pattern);
        if (match && !currentMedication.duration) {
          currentMedication.duration = match[0].trim();
          break;
        }
      }
      
      // Add general instructions
      if (!medicationPatterns.some(p => line.match(p))) {
        if (currentMedication.instructions) {
          currentMedication.instructions += ' ' + line;
        } else {
          currentMedication.instructions = line;
        }
      }
    }
  }
  
  // Add the last medication if exists
  if (currentMedication) {
    medications.push(currentMedication);
  }

  // If no medications found using patterns, try a simpler approach
  if (medications.length === 0) {
    // Look for lines that might be medications (contain numbers and letters)
    for (const line of lines) {
      if (/[A-Za-z].*\d+/.test(line) && line.length > 3 && line.length < 100) {
        const parts = line.split(/\s+/);
        let name = '';
        let dosage = '';
        
        for (let j = 0; j < parts.length; j++) {
          const part = parts[j];
          if (/\d+\s*(mg|ml|g|tablet|cap|drop)/i.test(part)) {
            dosage = part;
            name = parts.slice(0, j).join(' ');
            break;
          }
        }
        
        if (!name && parts.length > 0) {
          name = parts[0];
        }
        
        if (name) {
          medications.push({
            name: name.trim(),
            dosage: dosage.trim(),
            frequency: '',
            duration: '',
            instructions: line
          });
        }
      }
    }
  }

  return medications.slice(0, 10); // Limit to 10 medications
}

function extractDoctorName(text) {
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  // Common doctor name patterns
  const doctorPatterns = [
    /^Dr\.?\s+([A-Za-z\s\.]+)/i,
    /^Doctor\s+([A-Za-z\s\.]+)/i,
    /Physician:\s*([A-Za-z\s\.]+)/i,
    /Prescribed\s*by:?\s*([A-Za-z\s\.]+)/i,
    /^([A-Za-z\s\.]+),?\s*(M\.?D\.?|MBBS|MD)/i
  ];
  
  for (const line of lines.slice(0, 10)) { // Check first 10 lines
    for (const pattern of doctorPatterns) {
      const match = line.match(pattern);
      if (match && match[1]) {
        let doctorName = match[1].trim();
        // Clean up the name
        doctorName = doctorName.replace(/[,\.]+$/, ''); // Remove trailing punctuation
        doctorName = doctorName.replace(/\s+/g, ' '); // Normalize whitespace
        
        if (doctorName.length > 2 && doctorName.length < 50) {
          return doctorName;
        }
      }
    }
  }
  
  return '';
}
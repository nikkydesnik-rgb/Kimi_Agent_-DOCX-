import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';

function extractAllText(zip: PizZip): string {
  const textParts: string[] = [];
  const files = zip.files;

  for (const fileName of Object.keys(files)) {
    if (
      fileName.startsWith('word/') &&
      (fileName.endsWith('.xml') || fileName.includes('.xml.'))
    ) {
      const content = files[fileName].asText() || '';
      const regex = /<w:t[^>]*>([^<]*)<\/w:t>/g;
      let match;
      while ((match = regex.exec(content)) !== null) {
        textParts.push(match[1]);
      }
    }
  }

  return textParts.join(' ');
}

export function extractKeysFromDocx(arrayBuffer: ArrayBuffer): string[] {
  try {
    const zip = new PizZip(arrayBuffer);
    const xmlText = extractAllText(zip);

    const keyRegex = /\{\{([^}]+)\}\}/g;
    const keys: string[] = [];
    const found = new Set<string>();
    let match;

    while ((match = keyRegex.exec(xmlText)) !== null) {
      const key = match[1]?.trim();
      if (key && !found.has(key)) {
        found.add(key);
        keys.push(key);
      }
    }

    return keys;
  } catch (error) {
    console.error('Error parsing DOCX:', error);
    return [];
  }
}

export function fillDocxTemplate(
  arrayBuffer: ArrayBuffer,
  data: Record<string, string>
): ArrayBuffer {
  try {
    const zip = new PizZip(arrayBuffer);
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
    });
    doc.render(data);
    return doc.getZip().generate({
      type: 'arraybuffer',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
  } catch {
    return arrayBuffer;
  }
}

export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

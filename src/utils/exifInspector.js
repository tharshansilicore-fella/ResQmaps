/**
 * Lightweight local file & JPEG EXIF GPS inspector.
 * Runs entirely in the browser; never claims GPS accuracy when tags are absent.
 */

function readUint16(view, offset, littleEndian) {
  return view.getUint16(offset, littleEndian);
}

function readUint32(view, offset, littleEndian) {
  return view.getUint32(offset, littleEndian);
}

function checkJpegExifForGps(buffer) {
  const view = new DataView(buffer);
  if (view.byteLength < 12 || view.getUint16(0, false) !== 0xffd8) {
    return { hasExif: false, hasGpsTag: false, cameraMake: null };
  }

  let offset = 2;
  while (offset + 4 < view.byteLength) {
    const marker = view.getUint16(offset, false);
    offset += 2;
    if (marker === 0xffe1) {
      // APP1 segment
      const segmentLength = view.getUint16(offset, false);
      if (offset + 8 < view.byteLength) {
        const header =
          String.fromCharCode(view.getUint8(offset + 2)) +
          String.fromCharCode(view.getUint8(offset + 3)) +
          String.fromCharCode(view.getUint8(offset + 4)) +
          String.fromCharCode(view.getUint8(offset + 5));
        if (header === "Exif") {
          const tiffStart = offset + 8;
          const endianTag = view.getUint16(tiffStart, false);
          const littleEndian = endianTag === 0x4949;
          if (!littleEndian && endianTag !== 0x4d4d) {
            return { hasExif: false, hasGpsTag: false, cameraMake: null };
          }
          const ifdOffset = readUint32(view, tiffStart + 4, littleEndian);
          const dirStart = tiffStart + ifdOffset;
          if (dirStart + 2 >= view.byteLength) {
            return { hasExif: true, hasGpsTag: false, cameraMake: null };
          }
          const entries = readUint16(view, dirStart, littleEndian);
          let hasGpsTag = false;
          for (let i = 0; i < entries; i += 1) {
            const entryOffset = dirStart + 2 + i * 12;
            if (entryOffset + 12 > view.byteLength) break;
            const tag = readUint16(view, entryOffset, littleEndian);
            if (tag === 0x8825) {
              // GPSInfoIFDPointer
              hasGpsTag = true;
              break;
            }
          }
          return { hasExif: true, hasGpsTag, cameraMake: null };
        }
      }
      offset += segmentLength;
    } else if ((marker & 0xff00) !== 0xff00) {
      break;
    } else if (marker === 0xffda || marker === 0xffd9) {
      break;
    } else {
      const len = view.getUint16(offset, false);
      offset += len;
    }
  }

  return { hasExif: false, hasGpsTag: false, cameraMake: null };
}

export async function inspectMediaFile(file) {
  const isVideo = file.type.startsWith("video/");
  const isImage = file.type.startsWith("image/");
  let exifSummary = { hasExif: false, hasGpsTag: false };

  if (isImage && (file.type === "image/jpeg" || /\.jpe?g$/i.test(file.name))) {
    try {
      const slice = file.slice(0, 128 * 1024);
      const buffer = await slice.arrayBuffer();
      exifSummary = checkJpegExifForGps(buffer);
    } catch {
      exifSummary = { hasExif: false, hasGpsTag: false };
    }
  }

  const locationPrecision = exifSummary.hasGpsTag ? "exif_detected_unverified" : "user_provided";
  const gpsLabel = exifSummary.hasGpsTag
    ? "GPS EXIF tag detected in file header (coordinates unparsed in local demo — confirm manually)"
    : "No GPS / camera telemetry detected — location labeled Approximate / User-Provided";

  return {
    fileName: file.name,
    fileSizeBytes: file.size,
    mimeType: file.type || (isVideo ? "video/unknown" : "image/unknown"),
    mediaKind: isVideo ? "video" : "image",
    lastModifiedIso: new Date(file.lastModified).toISOString(),
    hasExif: exifSummary.hasExif,
    hasGpsTag: exifSummary.hasGpsTag,
    locationPrecision,
    gpsLabel
  };
}



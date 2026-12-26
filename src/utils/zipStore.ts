export interface ZipEntry {
  name: string
  data: Uint8Array
}

const crcTable = Uint32Array.from({ length: 256 }, (_, index) => {
  let value = index
  for (let bit = 0; bit < 8; bit++) {
    value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0)
  }
  return value >>> 0
})

function crc32(data: Uint8Array) {
  let crc = 0xffffffff
  for (const byte of data) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 0xff]
  return (crc ^ 0xffffffff) >>> 0
}

// Classic ZIP, little-endian, no compression or data descriptors.
export function zipStore(files: readonly ZipEntry[]): Blob {
  const encoder = new TextEncoder()
  const parts: BlobPart[] = []
  const directory: BlobPart[] = []
  const now = new Date()
  const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()
  let offset = 0
  let directorySize = 0
  if (files.length >= 0xffff) throw new RangeError('ZIP64 required')

  for (const { name, data } of files) {
    const filename = encoder.encode(name)
    const size = data.byteLength
    if (filename.length > 0xffff || offset + 30 + filename.length + size >= 0xffffffff) {
      throw new RangeError('ZIP entry too large')
    }
    const local = new DataView(new ArrayBuffer(30))
    local.setUint32(0, 0x04034b50, true)
    local.setUint16(4, 20, true)
    local.setUint16(6, 0x0800, true) // UTF-8
    local.setUint16(8, 0, true) // Store
    local.setUint16(10, time, true)
    local.setUint16(12, date, true)
    local.setUint32(14, crc32(data), true)
    local.setUint32(18, size, true)
    local.setUint32(22, size, true)
    local.setUint16(26, filename.length, true)
    parts.push(local, filename, data.buffer instanceof ArrayBuffer ? new Uint8Array(data.buffer, data.byteOffset, size) : data.slice())

    const central = new DataView(new ArrayBuffer(46))
    central.setUint32(0, 0x02014b50, true)
    central.setUint16(4, 20, true)
    // Version needed through extra-field length are identical in both headers.
    new Uint8Array(central.buffer, 6, 26).set(new Uint8Array(local.buffer, 4))
    central.setUint32(42, offset, true)
    directory.push(central, filename)
    directorySize += central.byteLength + filename.length
    offset += local.byteLength + filename.length + size
  }

  if (directorySize >= 0xffffffff) throw new RangeError('ZIP64 required')
  const end = new DataView(new ArrayBuffer(22))
  end.setUint32(0, 0x06054b50, true)
  end.setUint16(8, files.length, true)
  end.setUint16(10, files.length, true)
  end.setUint32(12, directorySize, true)
  end.setUint32(16, offset, true)
  return new Blob([...parts, ...directory, end], { type: 'application/zip' })
}

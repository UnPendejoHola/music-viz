export class AudioEngine {
  ctx: AudioContext | null = null
  analyser: AnalyserNode | null = null
  source: MediaElementAudioSourceNode | null = null
  dataArray: any = null
  bufferLength: number = 0

  async loadFile(file: File): Promise<HTMLAudioElement> {
    const url = URL.createObjectURL(file)
    const audio = new Audio(url)
    audio.loop = true

    this.ctx = new AudioContext()
    this.analyser = this.ctx.createAnalyser()
    this.analyser.fftSize = 256
    this.bufferLength = this.analyser.frequencyBinCount
    this.dataArray = new Uint8Array(this.bufferLength)

    this.source = this.ctx.createMediaElementSource(audio)
    this.source.connect(this.analyser)
    this.analyser.connect(this.ctx.destination)

    return audio
  }

  getFrequencyData(): Uint8Array {
    if (this.analyser && this.dataArray) {
      (this.analyser as any).getByteFrequencyData(this.dataArray)
    }
    return this.dataArray || new Uint8Array(0)
  }

  getAverage(): number {
    const data = this.getFrequencyData()
    if (data.length === 0) return 0
    let sum = 0
    for (let i = 0; i < data.length; i++) sum += data[i]
    return sum / data.length / 255
  }

  getBass(): number {
    const data = this.getFrequencyData()
    if (data.length === 0) return 0
    let sum = 0
    for (let i = 0; i < 5; i++) sum += data[i]
    return sum / 5 / 255
  }

  getTreble(): number {
    const data = this.getFrequencyData()
    if (data.length === 0) return 0
    let sum = 0
    for (let i = data.length - 10; i < data.length; i++) sum += data[i]
    return sum / 10 / 255
  }

  getSliced(bands: number): number[] {
    const data = this.getFrequencyData()
    if (data.length === 0) return Array(bands).fill(0)
    const result: number[] = []
    const chunkSize = Math.floor(data.length / bands)
    for (let i = 0; i < bands; i++) {
      let sum = 0
      for (let j = 0; j < chunkSize; j++) {
        sum += data[i * chunkSize + j] || 0
      }
      result.push(sum / chunkSize / 255)
    }
    return result
  }

  stop() {
    if (this.ctx) this.ctx.close()
  }
}

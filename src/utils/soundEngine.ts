// Synthesized holographic collector-card spin, shimmer & reveal audio engine

class HoloSoundEngine {
  private ctx: AudioContext | null = null
  public enabled = true

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) return null
      try {
        this.ctx = new AudioCtx()
      } catch {
        return null
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  /**
   * Soft crystalline card-pass tick as each 3D card orbits past the front camera.
   */
  playDetentTick(speed = 0.5) {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const clamped = Math.min(1, Math.max(0.15, speed))

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(860 + clamped * 520, now)
    osc.frequency.exponentialRampToValueAtTime(460, now + 0.035)

    gain.gain.setValueAtTime(0.035 + clamped * 0.025, now)
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.04)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.042)
  }

  /**
   * Shimmering deck-fan split sound when the annual report splits into 6 3D cards.
   */
  playSliceShear() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime

    const notes = [523.25, 659.25, 783.99]
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, now + i * 0.04)
      gain.gain.setValueAtTime(0.035, now + i * 0.04)
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.04 + 0.16)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + i * 0.04)
      osc.stop(now + i * 0.04 + 0.18)
    })
  }

  /**
   * Sparkling holographic foil reveal chord when the front card thrusts forward out of the 3D ring.
   */
  playCardDeal() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime

    // Crystalline fifth + octave shimmer
    const freqs = [587.33, 880, 1174.66, 1760]
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = i < 2 ? 'triangle' : 'sine'
      const t0 = now + i * 0.024
      osc.frequency.setValueAtTime(freq, t0)
      gain.gain.setValueAtTime(i < 2 ? 0.045 : 0.024, t0)
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.32)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(t0)
      osc.stop(t0 + 0.34)
    })
  }

  /**
   * Smooth foil card flip chime.
   */
  playCardFlip() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(480, now)
    osc.frequency.exponentialRampToValueAtTime(960, now + 0.06)
    gain.gain.setValueAtTime(0.035, now)
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.07)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.075)
  }
}

export const chuckSound = new HoloSoundEngine()

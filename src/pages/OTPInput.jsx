import { useRef, useEffect } from "react"

const OTPInput = ({ value, onChange, length = 6, autoFocus = false }) => {
  const inputs = useRef([])

  useEffect(() => {
    if (autoFocus && inputs.current[0]) {
      inputs.current[0].focus()
    }
  }, [autoFocus])

  const handleChange = (e, index) => {
    const val = e.target.value.replace(/\D/g, "")

    // Paste handling
    if (val.length === length) {
      onChange(val)
      inputs.current[length - 1]?.focus()
      return
    }

    const newValue = value.split("")
    newValue[index] = val[0] || ""
    onChange(newValue.join(""))

    // Smooth transition to next input
    if (val && index < length - 1) {
      setTimeout(() => {
        inputs.current[index + 1]?.focus()
      }, 50)
    }
  }

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      const newValue = value.split("")
      if (!newValue[index]) {
        if (index > 0) {
          inputs.current[index - 1]?.focus()
        }
      }
      newValue[index] = ""
      onChange(newValue.join(""))
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputs.current[index - 1]?.focus()
    } else if (e.key === "ArrowRight" && index < length - 1) {
      inputs.current[index + 1]?.focus()
    }
  }

  return (
    <div className="flex gap-3 justify-center">
      {Array.from({ length }).map((_, index) => (
        <input
          key={index}
          ref={(el) => (inputs.current[index] = el)}
          type="text"
          maxLength={1}
          value={value[index] || ""}
          onChange={(e) => handleChange(e, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          className="w-12 h-14 bg-[#111315] border border-white/5 rounded-xl text-center text-white text-2xl font-headline font-bold focus:outline-none focus:border-primary/50 transition-all focus:shadow-[0_0_20px_rgba(127,241,222,0.1)] outline-none"
        />
      ))}
    </div>
  )
}

export default OTPInput

import ButtonStyle from '@component/ButtonStyle'

// Switches the code shown and copied to theme-token classes (bg-primary, text-muted-foreground ...),
// so it follows whatever theme the project exports from /themes.
export default function PreviewTokens({ useTokens, handleSetUseTokens }) {
  return (
    <button
      type="button"
      onClick={() => handleSetUseTokens(!useTokens)}
      aria-pressed={useTokens}
      title="Copy with shadcn / tweakcn theme tokens instead of fixed colours"
    >
      <ButtonStyle buttonEmoji="🧩" buttonText="Theme tokens" buttonActive={useTokens} />
    </button>
  )
}
import { SlashTagComposer } from "./SlashTagComposer";

type Props = {
  value: string;
  onChange: (text: string) => void;
  label: string;
  hint: string;
  placeholder: string;
  previewLabel: string;
  maxTagsMessage: string;
  finishTagMessage?: string;
  chipColor?: string;
  onMaxTags?: () => void;
  onDraftOpenChange?: (open: boolean) => void;
};

/** Meme caption field with slash-tag draft + confirm flow */
export function InlineTagCaptionField(props: Props) {
  return <SlashTagComposer {...props} />;
}

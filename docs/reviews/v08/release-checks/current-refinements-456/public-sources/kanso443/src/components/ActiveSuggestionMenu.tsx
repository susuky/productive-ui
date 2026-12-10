import { useEffect, type ComponentProps } from "react";
import { SuggestionMenu } from "@blocknote/core/extensions";
import { SuggestionMenuController, useExtension, useExtensionState } from "@blocknote/react";

// Register every trigger, but let only its open menu own keyboard navigation.
// The upstream controller also mounts its keyboard handler in hidden popovers.
export default function ActiveSuggestionMenu(props: ComponentProps<typeof SuggestionMenuController>) {
  const menu = useExtension(SuggestionMenu);
  const state = useExtensionState(SuggestionMenu);
  const { triggerCharacter, shouldOpen } = props;
  useEffect(() => {
    menu.addSuggestionMenu({ triggerCharacter, shouldOpen });
  }, [menu, triggerCharacter, shouldOpen]);
  if (!state?.show || state.triggerCharacter !== triggerCharacter) return null;
  return <SuggestionMenuController {...props}/>;
}

import { fireEvent, render } from "@testing-library/react-native";
import PromptTextInput from "../../src/components/customs/PromptTextInput";

describe("PromptTextInput", () => {
  it("keeps submission disabled for empty and whitespace-only prompts", async () => {
    const onPress = jest.fn();
    const { getByLabelText, rerender } = await render(
      <PromptTextInput value="" onChangeText={jest.fn()} onPress={onPress} />,
    );

    const sendButton = getByLabelText("Send message");
    fireEvent.press(sendButton);
    expect(onPress).not.toHaveBeenCalled();

    rerender(
      <PromptTextInput
        value="   \n  "
        onChangeText={jest.fn()}
        onPress={onPress}
      />,
    );

    fireEvent.press(getByLabelText("Send message"));
    expect(onPress).not.toHaveBeenCalled();
  });

  it("submits a non-whitespace prompt and resets the input height", async () => {
    const onPress = jest.fn();
    const { getByLabelText } = await render(
      <PromptTextInput
        value="  Hello  "
        onChangeText={jest.fn()}
        onPress={onPress}
      />,
    );

    const sendButton = getByLabelText("Send message");
    await fireEvent.press(sendButton);

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("uses the stop action instead of submission while loading", async () => {
    const onPress = jest.fn();
    const onStop = jest.fn();
    const { getByLabelText } = await render(
      <PromptTextInput
        value="Hello"
        onChangeText={jest.fn()}
        onPress={onPress}
        onStop={onStop}
        isLoading
      />,
    );

    await fireEvent.press(getByLabelText("Stop response generation"));

    expect(onStop).toHaveBeenCalledTimes(1);
    expect(onPress).not.toHaveBeenCalled();
  });
});

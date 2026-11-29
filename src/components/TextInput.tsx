import { TextInput as RNTextInput, View } from "react-native";

interface TextInputProps {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  multiline?: boolean;
  onContentSizeChange?: (event: any) => void;
  style?: object;
  editable?: boolean;
}

export default function TextInput({
  placeholder,
  value,
  onChangeText,
  multiline = false,
  onContentSizeChange,
  style = {},
  editable = true,
}: TextInputProps) {
  return (
    <View>
      <RNTextInput
        className="bg-core-input text-text-primary focus:outline-none"
        placeholder={placeholder}
        placeholderTextColor="#848E9C"
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        onContentSizeChange={onContentSizeChange}
        style={style}
        editable={editable}
      />
    </View>
  );
}

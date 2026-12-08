import { Pressable, TextInput, View, type TextInputProps } from 'react-native';
import { FieldBox, INPUT_RESET, useFieldFocus } from './Field';
import { MagnifyingGlassIcon, XCircleIcon } from 'phosphor-react-native';
import { radius, size } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { textStyle } from '../primitives/AzText';

/** Capsule search, 40 on phones (36 on desktop), grey fill, magnifier at the start, clear button when filled. */
export function SearchField({ value, onChangeText, placeholder, desk, ...rest }: Omit<TextInputProps, 'style'> & { value: string; onChangeText: (t: string) => void; desk?: boolean }) {
  const { c } = useAz();
  const box = useFieldFocus();
  return (
    <FieldBox focus={box.focus} style={{ height: desk ? size.dField : size.search, borderRadius: radius.pill, backgroundColor: c.fill1, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: desk ? 12 : 14 }}>
      <MagnifyingGlassIcon size={18} color={c.text2} />
      <TextInput
        {...rest}
        ref={box.ref}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={c.text2}
        selectionColor={c.focus}
        accessibilityRole="search"
        returnKeyType="search"
        style={[textStyle(desk ? 'dBody' : 'body'), INPUT_RESET, { flex: 1, color: c.text, padding: 0, textAlign: 'right' }]}
      />
      {value ? (
        <Pressable onPress={() => onChangeText('')} accessibilityRole="button" accessibilityLabel="پاک کردن جست‌وجو" hitSlop={12}>
          <XCircleIcon size={18} color={c.text3} weight="fill" />
        </Pressable>
      ) : null}
    </FieldBox>
  );
}

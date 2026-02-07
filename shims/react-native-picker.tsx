/**
 * Web shim for @react-native-picker/picker.
 * Provides a web-compatible Picker using HTML <select> element
 * since the native Picker uses codegenNativeComponent which is unavailable in react-native-web.
 */
import React from 'react';
import { View } from 'react-native';

interface PickerItemProps {
  label: string;
  value: any;
  color?: string;
  enabled?: boolean;
}

const PickerItem = (_props: PickerItemProps) => null;

interface PickerProps {
  selectedValue?: any;
  onValueChange?: (value: any, index: number) => void;
  children?: React.ReactNode;
  style?: any;
  dropdownIconColor?: string;
  enabled?: boolean;
  mode?: 'dialog' | 'dropdown';
}

const PickerComponent = ({
  selectedValue,
  onValueChange,
  children,
  style,
}: PickerProps) => {
  const items: { label: string; value: any; color?: string }[] = [];
  React.Children.forEach(children, (child: any) => {
    if (child?.props) {
      items.push({
        label: child.props.label,
        value: child.props.value,
        color: child.props.color,
      });
    }
  });

  const handleChange = (e: any) => {
    const value = e.target.value;
    const index = items.findIndex((item) => String(item.value) === String(value));
    onValueChange?.(value, index);
  };

  return (
    <View style={{ width: '100%' }}>
      {React.createElement(
        'select',
        {
          value: selectedValue,
          onChange: handleChange,
          style: {
            height: 50,
            border: 'none',
            background: 'transparent',
            color: style?.color || '#FFFFFF',
            fontSize: 16,
            fontWeight: '600',
            width: '100%',
            padding: '0 8px',
            outline: 'none',
            cursor: 'pointer',
            WebkitAppearance: 'none',
            MozAppearance: 'none',
            appearance: 'none',
          },
        },
        items.map((item) =>
          React.createElement(
            'option',
            {
              key: String(item.value),
              value: item.value,
              style: { color: '#000000' },
            },
            item.label
          )
        )
      )}
    </View>
  );
};

type PickerType = typeof PickerComponent & { Item: typeof PickerItem };

const Picker = PickerComponent as PickerType;
Picker.Item = PickerItem;

export { Picker };

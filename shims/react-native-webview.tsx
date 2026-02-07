/**
 * Web shim for react-native-webview.
 * Provides a no-op component since WebView uses codegenNativeComponent
 * which is unavailable in react-native-web.
 */
import React from 'react';
import { View } from 'react-native';

const WebView = React.forwardRef<View, any>((props, ref) => {
  const { source, style } = props;

  if (source?.uri) {
    return React.createElement('iframe', {
      ref,
      src: source.uri,
      style: {
        border: 'none',
        width: '100%',
        height: '100%',
        ...(typeof style === 'object' ? style : {}),
      },
    });
  }

  return <View ref={ref} style={style} />;
});

WebView.displayName = 'WebView';

export { WebView };
export default WebView;

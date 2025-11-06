import React, { useRef, useEffect } from "react";
import { Platform,SafeAreaView, View } from "react-native";
import { WebView } from "react-native-webview";
import * as ScreenOrientation from "expo-screen-orientation";

export default function App() {
  const ref = useRef(null);

  // 🔒 Lock portrait on native (works in Expo Go too)
  useEffect(() => {
    if (Platform.OS !== "web") {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE)
        .catch(() => {});
    }
  }, []);

  if (Platform.OS === "web") {
    // Metro serves a URL string when requiring non-JS assets on web
    const htmlUrl = require("./assets/blockly/index.html");
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          <iframe
            title="Blockly"
            src={htmlUrl}             // ✅ Metro-served asset URL
            style={{ width: "100%", height: "100%", border: "none" }}
          />
        </View>
      </SafeAreaView>
    );
  }

  // ANDROID / iOS: load bundled HTML with WebView
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <WebView
        ref={ref}
        originWhitelist={["*"]}
        source={require("./assets/blockly/index.html")}
        allowFileAccess
        allowUniversalAccessFromFileURLs
      />
    </SafeAreaView>
  );
}

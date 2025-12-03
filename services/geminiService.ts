import { GoogleGenAI, Type } from "@google/genai";
import { AppConfig, GeneratedCode } from "../types";

const parseJson = (text: string) => {
    try {
        const start = text.indexOf('{');
        const end = text.lastIndexOf('}');
        if (start === -1 || end === -1) return null;
        return JSON.parse(text.substring(start, end + 1));
    } catch (e) {
        console.error("Failed to parse JSON", e);
        return null;
    }
}

export const generateAndroidCode = async (config: AppConfig): Promise<GeneratedCode> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    You are an expert Android Developer. I need you to generate the source code for a production-ready Android WebView application.
    
    App Details:
    - Name: ${config.appName}
    - Package: ${config.packageName}
    - URL to load: ${config.url}
    - Orientation: ${config.orientation}
    - Permissions needed: ${JSON.stringify(config.permissions)}

    Configuration Logic for WebView Settings:
    1. If "Fit to Screen" is ${config.fitToScreen}:
       - You MUST call 'settings.setUseWideViewPort(true)'
       - You MUST call 'settings.setLoadWithOverviewMode(true)'
    2. If "Enable Zoom" is ${config.enableZoom}:
       - You MUST call 'settings.setBuiltInZoomControls(true)'
       - You MUST call 'settings.setDisplayZoomControls(false)'

    Signing Configuration (Critical):
    - Enabled: ${config.signing.enabled}
    - Keystore File: "${config.signing.keystoreName}"
    - Key Alias: "${config.signing.keyAlias}"
    - Store Pass: "${config.signing.storePassword}"
    - Key Pass: "${config.signing.keyPassword}"
    
    Instructions:
    - If signing is enabled, generate a 'signingConfigs' block in 'build.gradle' specifically for 'release'.
    - Configure the 'buildTypes' block to use this signing config for 'release'.
    
    Please generate the content for four files:
    1. 'AndroidManifest.xml': Include all requested permissions, the application label, internet permission (mandatory), and correct activity declaration with intent filters.
    2. 'MainActivity.java': A Java Activity that extends AppCompatActivity. Configure WebView with JS, DomStorage. Implement 'onBackPressed'. Implement the view port and zoom logic.
    3. 'build.gradle': A module-level build.gradle (Kotlin DSL). Include dependencies for appcompat, webkit, material. **CRITICAL:** Include the signingConfig block using the provided keystore details.
    4. 'proguard-rules.pro': Standard ProGuard rules for a WebView app to allow code shrinking and obfuscation without breaking the app.

    Return the response as a JSON object with keys: "manifest", "mainActivity", "gradle", "proguard". 
    Do not use markdown code blocks in the JSON values.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                manifest: { type: Type.STRING },
                mainActivity: { type: Type.STRING },
                gradle: { type: Type.STRING },
                proguard: { type: Type.STRING }
            }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    const json = parseJson(text);
    
    if (!json) {
        return {
            manifest: "<!-- Error generating code -->",
            mainActivity: "// Error generating code",
            gradle: "// Error generating code",
            proguard: "# Error"
        };
    }

    return json as GeneratedCode;

  } catch (error) {
    console.error("Gemini generation error:", error);
    throw error;
  }
};
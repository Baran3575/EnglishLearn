package com.peraling.englishlearn;

import android.Manifest;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.annotation.NonNull;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import java.util.ArrayList;
import java.util.Locale;
import java.util.UUID;

public class MainActivity extends BridgeActivity {
    private static final int REQ_RECORD_AUDIO = 2001;
    private static final String CHROME_PREFS = "peraling_chrome_prefs";
    private static final String PREF_THEME_KEY = "theme";
    private static final int DARK_BAR_COLOR = Color.parseColor("#0C1017");
    private static final int DARK_BG_COLOR = Color.parseColor("#0C1017");
    private static final int LIGHT_CHROME_COLOR = Color.parseColor("#F5F7FA");

    private TextToSpeech tts;
    private boolean ttsReady = false;
    private SpeechRecognizer speechRecognizer;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        applySystemChrome(readSavedTheme());

        tts = new TextToSpeech(this, status -> {
            if (status == TextToSpeech.SUCCESS) {
                int res = tts.setLanguage(Locale.US);
                ttsReady = res != TextToSpeech.LANG_MISSING_DATA && res != TextToSpeech.LANG_NOT_SUPPORTED;
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override
                    public void onStart(String utteranceId) {}

                    @Override
                    public void onDone(String utteranceId) {
                        evalJs("window.__onNativeTtsEnd && window.__onNativeTtsEnd();");
                    }

                    @Override
                    public void onError(String utteranceId) {
                        evalJs("window.__onNativeTtsEnd && window.__onNativeTtsEnd();");
                    }
                });
            }
        });

        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().addJavascriptInterface(new PeraNativeSpeechBridge(), "PeraNativeSpeech");
        }
    }

    private String readSavedTheme() {
        try {
            SharedPreferences prefs = getSharedPreferences(CHROME_PREFS, MODE_PRIVATE);
            String saved = prefs.getString(PREF_THEME_KEY, "dark");
            return "light".equalsIgnoreCase(saved) ? "light" : "dark";
        } catch (Throwable ignored) {
            return "dark";
        }
    }

    private void saveThemePreference(String theme) {
        try {
            SharedPreferences prefs = getSharedPreferences(CHROME_PREFS, MODE_PRIVATE);
            prefs.edit().putString(PREF_THEME_KEY, theme).apply();
        } catch (Throwable ignored) {
            // Ignore preference write errors
        }
    }

    private void applySystemChrome(String rawTheme) {
        final boolean isLight = "light".equalsIgnoreCase(rawTheme);
        final int barColor = isLight ? LIGHT_CHROME_COLOR : DARK_BAR_COLOR;
        final int bgColor = isLight ? LIGHT_CHROME_COLOR : DARK_BG_COLOR;

        runOnUiThread(() -> {
            try {
                Window window = getWindow();
                if (window != null) {
                    window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
                    window.clearFlags(
                            WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS
                                    | WindowManager.LayoutParams.FLAG_TRANSLUCENT_NAVIGATION
                    );
                    window.setStatusBarColor(barColor);
                    window.setNavigationBarColor(barColor);
                    if (window.getDecorView() != null) {
                        window.getDecorView().setBackgroundColor(bgColor);
                        WindowInsetsControllerCompat controller =
                                WindowCompat.getInsetsController(window, window.getDecorView());
                        if (controller != null) {
                            controller.setAppearanceLightStatusBars(isLight);
                            controller.setAppearanceLightNavigationBars(isLight);
                        }
                    }
                }
                if (getBridge() != null && getBridge().getWebView() != null) {
                    getBridge().getWebView().setBackgroundColor(bgColor);
                }
            } catch (Throwable ignored) {
                // Guard older Android environments
            }
        });
    }

    private void evalJs(String script) {
        runOnUiThread(() -> {
            if (getBridge() != null && getBridge().getWebView() != null) {
                WebView webView = getBridge().getWebView();
                webView.evaluateJavascript(script, null);
            }
        });
    }

    private void startNativeListening() {
        runOnUiThread(() -> {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
                    != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(
                        this,
                        new String[]{Manifest.permission.RECORD_AUDIO},
                        REQ_RECORD_AUDIO
                );
                return;
            }

            if (!SpeechRecognizer.isRecognitionAvailable(this)) {
                evalJs("window.__onNativeSpeechError && window.__onNativeSpeechError('unavailable');");
                return;
            }

            if (speechRecognizer != null) {
                speechRecognizer.destroy();
            }
            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this);
            speechRecognizer.setRecognitionListener(new RecognitionListener() {
                @Override public void onReadyForSpeech(Bundle params) {}
                @Override public void onBeginningOfSpeech() {}
                @Override public void onRmsChanged(float rmsdB) {}
                @Override public void onBufferReceived(byte[] buffer) {}
                @Override public void onEndOfSpeech() {}

                @Override
                public void onError(int error) {
                    String msg = error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS
                            ? "not-allowed"
                            : "no-speech";
                    evalJs("window.__onNativeSpeechError && window.__onNativeSpeechError('" + msg + "');");
                }

                @Override
                public void onResults(Bundle results) {
                    ArrayList<String> matches = results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    String text = (matches != null && !matches.isEmpty()) ? matches.get(0) : "";
                    String escaped = text.replace("\\", "\\\\").replace("'", "\\'");
                    evalJs("window.__onNativeSpeechResult && window.__onNativeSpeechResult('" + escaped + "');");
                }

                @Override public void onPartialResults(Bundle partialResults) {}
                @Override public void onEvent(int eventType, Bundle params) {}
            });

            Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-US");
            intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
            speechRecognizer.startListening(intent);
        });
    }

    @Override
    public void onRequestPermissionsResult(
            int requestCode,
            @NonNull String[] permissions,
            @NonNull int[] grantResults
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_RECORD_AUDIO) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                startNativeListening();
            } else {
                evalJs("window.__onNativeSpeechError && window.__onNativeSpeechError('not-allowed');");
            }
        }
    }

    @Override
    public void onDestroy() {
        if (tts != null) {
            tts.stop();
            tts.shutdown();
        }
        if (speechRecognizer != null) {
            speechRecognizer.destroy();
        }
        super.onDestroy();
    }

    public class PeraNativeSpeechBridge {
        @JavascriptInterface
        public boolean isAvailable() {
            return true;
        }

        @JavascriptInterface
        public void speak(String text, float rate) {
            if (tts != null && ttsReady) {
                tts.setSpeechRate(Math.max(0.5f, Math.min(1.5f, rate)));
                tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, UUID.randomUUID().toString());
            } else {
                evalJs("window.__onNativeTtsEnd && window.__onNativeTtsEnd();");
            }
        }

        @JavascriptInterface
        public void stopSpeak() {
            if (tts != null) {
                tts.stop();
            }
        }

        @JavascriptInterface
        public void listen() {
            startNativeListening();
        }

        @JavascriptInterface
        public void stopListen() {
            runOnUiThread(() -> {
                if (speechRecognizer != null) {
                    try {
                        speechRecognizer.cancel();
                        speechRecognizer.destroy();
                    } catch (Throwable ignored) {
                        // Ignore teardown errors
                    }
                    speechRecognizer = null;
                }
            });
        }

        @JavascriptInterface
        public void setTheme(String theme) {
            String resolved = "light".equalsIgnoreCase(theme) ? "light" : "dark";
            saveThemePreference(resolved);
            applySystemChrome(resolved);
        }
    }
}

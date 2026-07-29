import streamlit as st
import os
import base64
import json

# ==============================================================================
# CONFIGURATION VARIABLES (EDIT HERE)
# ==============================================================================

HER_NAME = "Suji"

# Portrait Video (9:16) link
VIDEO_URL = "https://res.cloudinary.com/nfosglij/video/upload/v1785347720/love_video_kzxwru.mp4"

# Optional background music URL (empty so video audio plays)
BACKGROUND_MUSIC = ""

# Romantic typewriter love letter
LOVE_MESSAGE = """My Dearest Suji,

From the moment you entered my life, every single day has felt brighter, softer, and infinitely more meaningful.

You are my favorite thought in the morning, my comfort in the quiet evening, and my dream come true every single night. 

Thank you for being my anchor, my laughter, and my home. I love you more than words could ever say.

Forever & always,"""

# Optional photo list fallback
PHOTO_LIST = [
    "assets/images/photo1.jpg",
    "assets/images/photo2.jpg",
    "assets/images/photo3.jpg"
]

# ==============================================================================
# HELPER FUNCTIONS
# ==============================================================================

def get_asset_url(path: str) -> str:
    """Converts local file paths to base64 data URIs for seamless rendering."""
    if not path:
        return ""
    if path.startswith("http://") or path.startswith("https://") or path.startswith("data:"):
        return path
    if os.path.exists(path):
        ext = os.path.splitext(path)[1].lower().replace('.', '')
        if ext == 'jpg': 
            ext = 'jpeg'
        mime_type = f"video/{ext}" if ext in ['mp4', 'webm', 'mov'] else f"image/{ext}"
        try:
            with open(path, "rb") as f:
                encoded = base64.b64encode(f.read()).decode()
            return f"data:{mime_type};base64,{encoded}"
        except Exception:
            return path
    return path

def load_file_content(filepath: str) -> str:
    """Loads text contents of local CSS or JS files."""
    if os.path.exists(filepath):
        with open(filepath, "r", encoding="utf-8") as f:
            return f.read()
    return ""

# ==============================================================================
# APPLICATION ENTRYPOINT
# ==============================================================================

st.set_page_config(
    page_title=f"For {HER_NAME} ❤️",
    page_icon="❤️",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# Streamlit outer chrome reset
st.markdown("""
    <style>
    /* Hide top header and deploy buttons */
    header, [data-testid="stHeader"], [data-testid="stToolbar"], .stDeployButton {
        display: none !important;
        visibility: hidden !important;
    }
    /* Remove padding from main containers */
    .appview-container, .main, .block-container, [data-testid="stAppViewContainer"], [data-testid="stMainBlockContainer"], [data-testid="stVerticalBlock"] {
        padding: 0px !important;
        margin: 0px !important;
        max-width: 100% !important;
        width: 100vw !important;
        height: 100vh !important;
        overflow: hidden !important;
    }
    /* Make the iframe container cover the whole screen */
    div[data-testid="stElementContainer"] {
        padding: 0px !important;
        margin: 0px !important;
        width: 100vw !important;
        height: 100vh !important;
    }
    /* Force the iframe itself to be absolute and fill the viewport */
    iframe {
        position: fixed !important;
        top: 0px !important;
        left: 0px !important;
        width: 100vw !important;
        height: 100vh !important;
        border: none !important;
        z-index: 999999 !important;
    }
    /* Remove default gray background of Streamlit */
    .stApp {
        background-color: transparent !important;
    }
    </style>
""", unsafe_allow_html=True)


HTML_TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <style>
    __CSS__
    </style>
</head>
<body>
    <div class="romantic-root">
        <!-- Background Canvases -->
        <canvas id="particle-canvas"></canvas>
        <canvas id="fx-canvas"></canvas>
        
        <!-- Ambient Glow Orbs -->
        <div class="glow-orb glow-orb-1"></div>
        <div class="glow-orb glow-orb-2"></div>

        <!-- STEP 1: WELCOME SCREEN -->
        <div id="step-1" class="step-pane active">
            <div class="glass-card">
                <div class="glowing-heart-icon">❤️</div>
                <h1 class="title-large">Hey __HER_NAME__ ❤️</h1>
                <p class="subtitle-text">I have something special for you...</p>
                <button class="btn-luxury" onclick="window.goToStep(2)">
                    Continue ✨
                </button>
            </div>
        </div>

        <!-- STEP 2: COUNTDOWN -->
        <div id="step-2" class="step-pane">
            <div class="glass-card">
                <div class="countdown-number" id="countdown-num">3</div>
            </div>
        </div>

        <!-- STEP 3: MEMORIES VIDEO PLAYER (9:16 PORTRAIT) -->
        <div id="step-3" class="step-pane">
            <div class="glass-card" style="max-width: 420px; padding: 2rem 1.4rem;">
                <h2 class="title-large" style="font-size: 2.1rem; margin-bottom: 0.2rem;">Our Beautiful Memories</h2>
                <div class="video-wrapper-portrait">
                    <video id="memory-video" playsinline webkit-playsinline preload="auto" controls autoplay loop>
                        <source src="__PROCESSED_VIDEO__" type="video/mp4">
                        Your browser does not support HTML5 video.
                    </video>
                    <div id="memory-video-overlay" class="video-play-overlay" style="display: none;">
                        <div class="play-circle">
                            <svg class="play-icon-svg" viewBox="0 0 24 24">
                                <path d="M8 5v14l11-7z"/>
                            </svg>
                        </div>
                        <p style="margin-top: 15px; font-weight: 500; letter-spacing: 1px;">PLAY OUR MEMORIES VIDEO</p>
                    </div>
                </div>
                <div style="margin-top: 1.2rem;">
                    <button class="btn-luxury" onclick="window.goToStep(4)">
                        Read My Heart ❤️
                    </button>
                </div>
            </div>
        </div>

        <!-- STEP 4: TYPEWRITER LOVE LETTER -->
        <div id="step-4" class="step-pane">
            <div class="glass-card letter-card">
                <h2 class="letter-title">My Dearest __HER_NAME__,</h2>
                <div class="letter-content">
                    <span id="typewriter-text"></span><span class="type-cursor"></span>
                </div>
                <div style="text-align: center; margin-top: 2rem;">
                    <button id="letter-next-btn" class="btn-luxury" style="display: none;" onclick="window.goToStep(5)">
                        Always Yours ❤️
                    </button>
                </div>
            </div>
        </div>

        <!-- STEP 5: ROMANTIC GRAND REVEAL -->
        <div id="step-5" class="step-pane">
            <div class="glass-card">
                <div class="glowing-heart-icon">💖</div>
                <div class="huge-glowing-text">I Love You ❤️</div>
                <p class="subtitle-text">You mean the whole world to me.</p>
                <button class="btn-luxury" onclick="window.goToStep(6)">
                    One Last Question... ✨
                </button>
            </div>
        </div>

        <!-- STEP 6: PROPOSAL QUESTION -->
        <div id="step-6" class="step-pane">
            <div class="glass-card proposal-card">
                <div class="glowing-heart-icon">💍</div>
                <h2 class="title-large" style="font-size: 2.6rem; margin-bottom: 1.5rem;">
                    Will You Stay With Me Forever?
                </h2>
                <div class="btn-group">
                    <button class="btn-luxury" onclick="window.goToStep(7)">
                        YES ❤️
                    </button>
                    <button class="btn-luxury" onclick="window.goToStep(7)">
                        FOREVER ❤️
                    </button>
                </div>
            </div>
        </div>

        <!-- STEP 7: FINAL CELEBRATION -->
        <div id="step-7" class="step-pane">
            <div class="glass-card">
                <div class="glowing-heart-icon">🎆</div>
                <div class="huge-glowing-text">Thank You ❤️</div>
                <p class="celebration-message">
                    You make my heart complete. Here's to a lifetime of happiness, laughter, and endless love together!
                </p>
            </div>
        </div>
    </div>

    <script>
    __JS__
    
    // Initialize App Engine
    document.addEventListener('DOMContentLoaded', function() {
        try {
            const rawJson = decodeURIComponent(escape(atob("__B64_CONFIG__")));
            const config = JSON.parse(rawJson);
            window.initRomanticApp(config);
        } catch (e) {
            console.error("Config init error:", e);
        }
    });
    </script>
</body>
</html>
"""

def render_romantic_app():
    css_content = load_file_content("assets/styles.css")
    js_content = load_file_content("assets/script.js")

    processed_photos = [get_asset_url(p) for p in PHOTO_LIST]
    processed_video = get_asset_url(VIDEO_URL)
    processed_music = get_asset_url(BACKGROUND_MUSIC)

    config_data = {
        "HER_NAME": HER_NAME,
        "VIDEO_URL": processed_video,
        "BACKGROUND_MUSIC": processed_music,
        "LOVE_MESSAGE": LOVE_MESSAGE,
        "PHOTO_LIST": processed_photos
    }
    js_config_json = json.dumps(config_data)
    b64_config = base64.b64encode(js_config_json.encode('utf-8')).decode('utf-8')

    html_content = (HTML_TEMPLATE
        .replace("__CSS__", css_content)
        .replace("__JS__", js_content)
        .replace("__B64_CONFIG__", b64_config)
        .replace("__HER_NAME__", HER_NAME)
        .replace("__PROCESSED_VIDEO__", processed_video)
    )

    st.components.v1.html(html_content, height=900, scrolling=False)

render_romantic_app()

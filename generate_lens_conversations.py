"""
Generate lens conversation audio files using OpenAI and Deepgram TTS.

This script creates 6 different conversation scenarios about premium lens options,
alternating between different voices for each role to simulate natural dialogue.
First 3 conversations use OpenAI TTS, next 3 use Deepgram TTS.
"""

import os
import time
from pathlib import Path
from io import BytesIO

# Check if openai is installed
try:
    import openai
except ImportError:
    print("⚠️  openai not found. Installing...")
    import subprocess
    subprocess.check_call(["pip", "install", "openai"])
    import openai

try:
    from pydub import AudioSegment
except ImportError:
    print("⚠️  pydub not found. Installing...")
    import subprocess
    subprocess.check_call(["pip", "install", "pydub"])
    from pydub import AudioSegment

try:
    import requests
except ImportError:
    print("⚠️  requests not found. Installing...")
    import subprocess
    subprocess.check_call(["pip", "install", "requests"])
    import requests

# Initialize API keys
openai.api_key = os.getenv("OPENAI_API_KEY")
if not openai.api_key:
    raise ValueError("OPENAI_API_KEY environment variable not set")

deepgram_api_key = os.getenv("DEEPGRAM_API_KEY")
if not deepgram_api_key:
    raise ValueError("DEEPGRAM_API_KEY environment variable not set")

# Create output directory (in public folder for Next.js to serve)
output_dir = Path("public/lens_conversations")
output_dir.mkdir(parents=True, exist_ok=True)

# Conversation definitions
conversations = {
    "01_easy_patient": [
        ("Navigator", "Mr. Davis, based on your exam, you qualify for a premium lens that can help you see both near and far without glasses."),
        ("Patient", "Oh, that sounds great. Does insurance cover it?"),
        ("Navigator", "The standard lens is covered, but the premium lens has an upgrade fee of about fifteen hundred dollars per eye. Many patients love the freedom from glasses."),
        ("Patient", "Honestly, that sounds worth it. How do I sign up?"),
        ("Navigator", "Perfect, we'll note it in your chart and get you scheduled.")
    ],
    "02_difficult_patient": [
        ("Navigator", "Mr. Lopez, we offer a premium lens that corrects both distance and reading vision."),
        ("Patient", "So it's extra money, right? I'm not paying more."),
        ("Navigator", "I understand. Most people start there. The upgrade isn't required, but many choose it to avoid needing two pairs of glasses."),
        ("Patient", "My friend got the regular one and says it's fine."),
        ("Navigator", "That's true; the standard works for distance. You'd still need readers — would that bother you day to day?")
    ],
    "03_moderately_aware": [
        ("Patient", "I saw ads for multifocal lenses — are those what you're talking about?"),
        ("Navigator", "Exactly, those lenses reduce dependence on glasses."),
        ("Patient", "I heard they cause halos at night."),
        ("Navigator", "Some people notice that at first, but most adapt quickly."),
        ("Patient", "Okay, that sounds reasonable.")
    ],
    "04_elderly_with_caregiver": [
        ("Navigator", "Mrs. Green, your vision could improve with a premium lens that helps with both reading and driving."),
        ("Caregiver", "Mom, remember you said you hate your bifocals?"),
        ("Mrs. Green", "Yes, but will Medicare pay for it?"),
        ("Navigator", "Medicare covers the surgery itself, but the lens upgrade is a separate cost."),
        ("Caregiver", "I can help with the cost if it helps her see better."),
        ("Mrs. Green", "Well, if you think it's worth it …")
    ],
    "05_time_pressed": [
        ("Navigator", "You're a candidate for a premium lens that can reduce your need for glasses."),
        ("Patient", "I'm in a rush — is this mandatory?"),
        ("Navigator", "Not at all. It's optional, but think of it as a once-in-a-lifetime choice since the lens stays with you forever."),
        ("Patient", "Okay, can I get info to read later?"),
        ("Navigator", "Absolutely, I'll text you a summary and we can discuss at your pre-op.")
    ],
    "06_skeptical": [
        ("Patient", "Is this another add-on? Sounds like a sales pitch."),
        ("Navigator", "Fair question. My job is to explain all options so you can decide what fits your vision goals."),
        ("Patient", "Does my doctor actually recommend it?"),
        ("Navigator", "Yes, because your astigmatism can be corrected at the same time, improving sharpness."),
        ("Patient", "Okay, if it's about quality not profit, I'll think on it.")
    ]
}

# OpenAI voice mapping for each role
openai_voices = {
    "Navigator": "alloy",
    "Patient": "verse",
    "Caregiver": "coral",
    "Mrs. Green": "copper",
    "Patient1": "verse",
    "Patient2": "copper"
}

# Deepgram voice mapping for each role (Aura models)
deepgram_voices = {
    "Navigator": "aura-asteria-en",
    "Patient": "aura-luna-en",
    "Caregiver": "aura-stella-en",
    "Mrs. Green": "aura-athena-en",
    "Patient1": "aura-luna-en",
    "Patient2": "aura-athena-en"
}

def generate_speech_deepgram(text: str, voice: str) -> bytes:
    """
    Generate speech using Deepgram TTS API.
    
    @param {str} text - Text to synthesize.
    @param {str} voice - Deepgram Aura voice model name.
    @returns {bytes} - Audio data in WAV format.
    @throws {Exception} - If API request fails.
    """
    url = "https://api.deepgram.com/v1/speak"
    headers = {
        "Authorization": f"Token {deepgram_api_key}",
        "Content-Type": "application/json"
    }
    data = {
        "text": text,
        "model": voice,
        "encoding": "linear16",
        "container": "wav"
    }
    
    response = requests.post(url, headers=headers, json=data)
    
    if response.status_code != 200:
        raise Exception(f"Deepgram API error: {response.status_code} - {response.text}")
    
    return response.content

def generate_conversation_audio(filename: str, dialogue: list, provider: str = "openai") -> None:
    """
    Generate audio for a conversation by synthesizing each line and combining them.
    
    @param {str} filename - Base filename for the output (without extension).
    @param {list} dialogue - List of tuples (role, text) representing the conversation.
    @param {str} provider - TTS provider to use: "openai" or "deepgram".
    """
    print(f"\n🎧 Generating {filename}.mp3 using {provider.upper()}...")
    
    audio_segments = []
    
    for role, line in dialogue:
        print(f"  {role}: {line}")
        
        try:
            if provider == "openai":
                # Get OpenAI voice for this role
                voice = openai_voices.get(role, "alloy")
                
                # Generate speech using OpenAI TTS
                response = openai.audio.speech.create(
                    model="gpt-4o-mini-tts",
                    voice=voice,
                    input=line
                )
                
                # Read audio data (MP3 format)
                audio_data = response.content
                audio_segment = AudioSegment.from_file(BytesIO(audio_data), format="mp3")
                
            elif provider == "deepgram":
                # Get Deepgram voice for this role
                voice = deepgram_voices.get(role, "aura-asteria-en")
                
                # Generate speech using Deepgram TTS (returns WAV)
                audio_data = generate_speech_deepgram(line, voice)
                audio_segment = AudioSegment.from_file(BytesIO(audio_data), format="wav")
                
            else:
                raise ValueError(f"Unknown provider: {provider}")
            
            audio_segments.append(audio_segment)
            
            # Add a short pause between speakers (500ms)
            pause = AudioSegment.silent(duration=500)
            audio_segments.append(pause)
            
            # Small delay to avoid rate limiting
            time.sleep(0.5)
            
        except Exception as e:
            print(f"  ⚠️  Error generating audio for {role}: {e}")
            continue
    
    # Combine all audio segments
    if audio_segments:
        combined_audio = sum(audio_segments)
        
        # Export as MP3 (converts from WAV if needed)
        output_path = output_dir / f"{filename}.mp3"
        combined_audio.export(output_path, format="mp3")
        print(f"  ✅ Saved to {output_path}")
    else:
        print(f"  ❌ No audio generated for {filename}")

# Generate all conversations
if __name__ == "__main__":
    print("🚀 Starting lens conversation generation...")
    print(f"📁 Output directory: {output_dir.absolute()}")
    
    for filename, dialogue in conversations.items():
        # Route conversations 01-03 to OpenAI, 04-06 to Deepgram
        if filename.startswith(("01_", "02_", "03_")):
            provider = "openai"
        elif filename.startswith(("04_", "05_", "06_")):
            provider = "deepgram"
        else:
            provider = "openai"  # Default fallback
        
        generate_conversation_audio(filename, dialogue, provider)
    
    print("\n✅ All 6 lens conversations created in 'public/lens_conversations/' folder.")
    print("   The audio files are now ready to be served by Next.js!")


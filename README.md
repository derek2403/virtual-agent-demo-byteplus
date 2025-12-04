# Virtual Avatar Setup

This project consists of a Python script that generates virtual avatar video streams and a Next.js client that displays the avatar.

## Prerequisites

- Locally tested on Python 3.12
- Node.js 16+
- BytePlus RTC account
- ByteDance Avatar service access

## Setup Instructions

### 1. Configure RTC Settings

Edit `avatar-viewer-nextjs/public/config.json`:

```json
{
  "rtc_app_id": "YOUR_RTC_APP_ID",
  "rtc_room_id": "58789785",
  "avatar_config":{
    "avatar_app_id": "YOUR_AVATAR_APP_ID",
    "avatar_token": "YOUR_AVATAR_TOKEN",
    "avatar_role": "YOUR_AVATAR_ROLE",
    "avatar_type": "3min",
    "avatar_input_mode": "audio",
    "rtc":{
      "user_id": "12345",
      "user_token": "YOUR_AVATAR_USER_TOKEN"
    }
  },
  "client_config":{
    "rtc":{
      "user_id":"54321",
      "user_token":"YOUR_CLIENT_USER_TOKEN"
    }
  }
}
```

**Required Configuration:**
- `rtc_app_id`: Get from [BytePlus RTC Console](https://console.byteplus.com/rtc)
- `rtc_room_id`: Any unique room ID (e.g., random number)
- `avatar_config.avatar_app_id`: Get from ByteDance Avatar service
- `avatar_config.avatar_token`: Get from ByteDance Avatar service
- `avatar_config.avatar_role`: Avatar character name from ByteDance Avatar service
- `avatar_config.rtc.user_id`: Avatar user ID (e.g., "12345")
- `avatar_config.rtc.user_token`: Generate token for avatar user from BytePlus console
- `client_config.rtc.user_id`: Client user ID (e.g., "54321") 
- `client_config.rtc.user_token`: Generate token for client user from BytePlus console

### 2. Get Avatar Service Credentials

1. Get ByteDance Avatar service access
2. Obtain your avatar credentials:
   - `avatar_app_id`: Your avatar application ID
   - `avatar_token`: Your avatar service token
   - `avatar_role`: Your avatar character name

### 3. Generate RTC Tokens

1. Go to [BytePlus RTC Console](https://console.byteplus.com/rtc)
2. Select your app
3. Go to "App Management" > "Generate Temp Token"
4. Generate tokens for both user IDs:
   - Avatar user (e.g., "12345")
   - Client user (e.g., "54321")
5. Copy tokens to config.json

### 4. Next.js Setup (Avatar Viewer)

```bash
# Navigate to viewer directory
cd avatar-viewer-nextjs

# Install dependencies
npm install

# Start development server
npm run dev
```

### 5. Python Setup (Avatar Generator)

```bash
# Install dependencies
pip install -r requirements.txt

# Add your audio file
# Place a PCM audio file named 'test.pcm' in the root directory
# Format: 16kHz, 1 channel, 16-bit PCM

# Run avatar script
python test_avatar_live.py
```

## Usage

1. **Open the viewer**: Go to `http://localhost:3000`
2. **Join the room**: Click "Start Viewing Avatar" button
3. **Start the avatar**: Run `python test_avatar_live.py`
4. **View avatar**: The avatar video will appear along with video and audio

## File Structure

```
Virtual Avatar/
├── test_avatar_live.py          # Avatar generator script
├── requirements.txt             # Python dependencies
├── test.pcm                     # Audio input file
└── avatar-viewer-nextjs/
    ├── public/config.json       # Shared configuration
    ├── components/
    │   └── AvatarViewer.tsx     # Main viewer component
    ├── pages/
    │   └── index.tsx            # Home page
    └── package.json             # Node.js dependencies
```

## Troubleshooting

### Avatar not showing
- Check that both tokens are valid and not expired
- Verify room IDs match in config
- Ensure avatar script is running and connected
- Check browser console for RTC connection errors

### Audio issues
- Verify `test.pcm` file format (16kHz, 1 channel, 16-bit)
- Check avatar script logs for audio processing errors

### Connection issues
- Verify RTC app ID is correct
- Check network connectivity
- Ensure tokens have proper permissions (publish for avatar, subscribe for client)

## Notes

- Tokens expire after a certain time - regenerate if needed
- The avatar script must stay running to maintain the video stream
- Use Ctrl+C to stop the avatar script
- The viewer automatically handles video aspect ratio (portrait mode)
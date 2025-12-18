# Avatar Viewer - Next.js

A Next.js web application to watch virtual avatar streams using BytePlus RTC.

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Generate viewer token:**
   - Go to [BytePlus Console](https://console.byteplus.com/rtc)
   - Navigate to App Management → Your App
   - Generate temporary token with:
     - Room ID: `58789785`
     - User ID: `viewer_001`

3. **Update Configuration:**
   - Open `public/config.json`
   - Update `rtc_app_id`, `rtc_room_id` and tokens with your credentials.

4. **Run the app:**
   ```bash
   npm run dev
   ```

5. **Watch avatar:**
   - Open http://localhost:3000
   - Run your avatar script (`python test_avatar_live.py`)
   - Avatar video will appear in the viewer

## Configuration

The viewer connects to the same RTC room as your avatar. Current configuration (in `public/config.json`):
- **App ID:** `69425432cfa2a9016c3c5eb2`
- **Room ID:** `100`
- **Viewer ID:** `100`

## Troubleshooting

- Ensure both avatar and viewer use the same room ID
- Generate separate tokens for avatar and viewer
- Check browser console for connection errors
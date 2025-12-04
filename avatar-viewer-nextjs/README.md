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

3. **Update token:**
   - Replace `REPLACE_WITH_VIEWER_TOKEN` in `components/AvatarViewer.tsx`

4. **Run the app:**
   ```bash
   npm run dev
   ```

5. **Watch avatar:**
   - Open http://localhost:3000
   - Run your avatar script (`python test_avatar_live.py`)
   - Avatar video will appear in the viewer

## Configuration

The viewer connects to the same RTC room as your avatar:
- **App ID:** `693155ef6b90830171f4f963`
- **Room ID:** `58789785`
- **Viewer ID:** `viewer_001`

## Troubleshooting

- Ensure both avatar and viewer use the same room ID
- Generate separate tokens for avatar and viewer
- Check browser console for connection errors
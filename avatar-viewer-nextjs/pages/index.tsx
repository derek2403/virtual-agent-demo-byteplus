import { useEffect, useRef, useState } from 'react';
import AvatarViewer from '../components/AvatarViewer';

export default function Home() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Virtual Avatar Viewer</h1>
      <AvatarViewer />
    </div>
  );
}
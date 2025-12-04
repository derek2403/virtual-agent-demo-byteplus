import { useEffect, useRef, useState, useCallback } from 'react';
import BytePlusRTC, { MediaType } from '@byteplus/rtc';

const AvatarViewer = () => {
  const videoContainerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<any>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [status, setStatus] = useState('Disconnected');
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [rtcReady, setRtcReady] = useState(false);
  const [remoteStreams, setRemoteStreams] = useState<{[key: string]: boolean}>({});

  const [config, setConfig] = useState<any>(null);

  // Load configuration
  useEffect(() => {
    fetch('config.json')
      .then(res => res.json())
      .then(data => setConfig({
        appId: data.rtc_app_id,
        roomId: data.rtc_room_id,
        userId: data.client_config.rtc.user_id,
        token: data.client_config.rtc.user_token
      }))
      .catch(err => console.error('Failed to load config:', err));
  }, []);

  useEffect(() => {
    if (!config) return;
    
    const setupRTC = async () => {
      try {
        setStatus('Connecting...');
        
        // Create engine instance
        const engine = BytePlusRTC.createEngine(config.appId);
        engineRef.current = engine;

        // Event listeners
        engine.on(BytePlusRTC.events.onUserJoined, (userInfo: any) => {
          console.log('User joined:', userInfo);
          setStatus(`User joined: ${userInfo.userId}`);
        });

        engine.on(BytePlusRTC.events.onUserPublishStream, handleUserPublishStream);

        engine.on(BytePlusRTC.events.onRoomStateChanged, (e: any) => {
          if (e.state === 'joined') {
            setIsConnected(true);
            setStatus('Connected to room');
          }
        });

        setRtcReady(true);
        setStatus('RTC Ready - Click Start Viewing');

      } catch (error) {
        console.error('RTC setup failed:', error);
        setStatus('Connection failed');
      }
    };

    setupRTC();
  }, [config]);

  const handleUserPublishStream = useCallback(
    (stream: { userId: string; mediaType: MediaType }) => {
      console.log('User published stream:', stream);
      setStatus('Avatar stream detected');
      
      const userId = stream.userId;
      if (stream.mediaType & MediaType.VIDEO) {
        setRemoteStreams(prev => ({ ...prev, [userId]: true }));
        try {
          const videoPlayerOption = {
            "userId": userId, // Use actual stream userId
            "renderDom": videoContainerRef.current,
            "renderMode": 1 // 1=fit, 2=fill
          };
          
          const videoElement = engineRef.current?.setRemoteVideoPlayer(0, videoPlayerOption);
          
          // Add event listeners to debug video
          if (videoElement) {
            videoElement.addEventListener('loadedmetadata', () => {
              console.log('Video metadata loaded:', videoElement.videoWidth, 'x', videoElement.videoHeight);
            });
            videoElement.addEventListener('canplay', () => {
              console.log('Video can play');
            });
            videoElement.addEventListener('playing', () => {
              console.log('Video is playing');
            });
            
            // Style the created video element
            videoElement.style.width = '100%';
            videoElement.style.height = '100%';
            videoElement.style.objectFit = 'contain';
          }
          
          setStatus('Video stream connected');
        } catch (error) {
          console.error('Failed to set video player:', error);
          setStatus('Video setup failed');
        }
      }
    },
    []
  );

  useEffect(() => {

    return () => {
      if (engineRef.current) {
        engineRef.current.leaveRoom();
        engineRef.current.destroy();
      }
    };
  }, [handleUserPublishStream]);

  const startViewing = async () => {
    if (!engineRef.current || !rtcReady) return;
    
    try {
      setAudioEnabled(true);
      setStatus('Joining room...');
      
      // Join room after user gesture
      await engineRef.current.joinRoom(
        config.token,
        config.roomId,
        { userId: config.userId },
        {
          isAutoPublish: false,
          isAutoSubscribeAudio: true,
          isAutoSubscribeVideo: true
        }
      );
    } catch (error) {
      console.error('Failed to join room:', error);
      setStatus('Failed to join room');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <p>Status: <strong>{status}</strong></p>
        <p>Room ID: {config?.roomId}</p>
        <p>Viewer ID: {config?.userId}</p>
        
        {rtcReady && !isConnected && (
          <button 
            onClick={startViewing}
            style={{ 
              padding: '12px 24px', 
              fontSize: '16px', 
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Start Viewing Avatar
          </button>
        )}
      </div>
      
      <div style={{ 
        border: '2px solid #ccc', 
        borderRadius: '8px', 
        overflow: 'hidden',
        width: '360px', // Adjusted for portrait aspect ratio
        height: '640px',
        backgroundColor: '#000'
      }}>
        <div
          ref={videoContainerRef}
          style={{ 
            width: '100%', 
            height: '100%'
          }}
        />
      </div>
      
      <div style={{ marginTop: '20px', fontSize: '14px', color: '#666' }}>
        <p>To watch the avatar:</p>
        <ol>
          <li>Generate a viewer token from BytePlus console</li>
          <li>Replace REPLACE_WITH_VIEWER_TOKEN in the code</li>
          <li>Run your avatar script</li>
          <li>The avatar video will appear above</li>
        </ol>
      </div>
    </div>
  );
};

export default AvatarViewer;
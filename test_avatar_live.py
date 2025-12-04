import json
import logging
import traceback
import uuid
import websocket

logging.basicConfig(format="%(asctime)s - %(levelname)s: %(message)s", level=logging.INFO)

# client side
StartLiveHeader = "|CTL|00|"
CloseLiveHeader = "|CTL|01|"
EndStreamingAudioHeader = "|CTL|12|"
StreamingAudioHeader = "|DAT|02|"

# server side
StartLiveAckHeader = "|MSG|00|"
PlayStatusHeader = "|DAT|02|"

PlayStatusVoiceStart = "voice_start"
PlayStatusVoiceEnd = "voice_end"

pkgSize = 16000 * 2  # 1s PCM data (16kHz, 1 channel, 16 bits)


def init() -> websocket.WebSocket:
    # Load configuration from config.json
    with open('avatar-viewer-nextjs/public/config.json', 'r') as f:
        config = json.load(f)
    
    # 开播
    ws = websocket.create_connection("wss://openspeech.bytedance.com/virtual_human/avatar_live/live")
    startLiveInfo = {
        "live": {
            "live_id": "test_tob_" + str(uuid.uuid4()),
        },
        "auth": {
            "appid": config["avatar_config"]["avatar_app_id"],
            "token": config["avatar_config"]["avatar_token"],
        },
        "avatar": {
            "avatar_type": config["avatar_config"]["avatar_type"],
            "input_mode": config["avatar_config"]["avatar_input_mode"],
            "role": config["avatar_config"]["avatar_role"],
        },
        "streaming": {
            "type": "bytertc",
            "rtc_app_id": config["rtc_app_id"],
            "rtc_room_id": config["rtc_room_id"],
            "rtc_uid": config["avatar_config"]["rtc"]["user_id"],
            "rtc_token": config["avatar_config"]["rtc"]["user_token"],
        },
    }
    logging.info(startLiveInfo)
    ws.send(StartLiveHeader + json.dumps(startLiveInfo))
    # TODO：预计 10s 内，需要加超时
    ack = ws.recv()
    logging.info(ack)
    ackInfo = json.loads(ack[8:])
    if ackInfo["code"] != 1000:
        raise Exception(f"[{ackInfo['code']}] {ackInfo['message']}")
    return ws


def sendAudio(ws: websocket.WebSocket, filePath: str):
    import time
    # 发送流式音频
    with open(filePath, "rb") as f:
        audio = f.read()
    start = 0
    while start < len(audio):
        end = start + pkgSize
        if end > len(audio):
            end = len(audio)
        ws.send(StreamingAudioHeader.encode() + audio[start:end], websocket.ABNF.OPCODE_BINARY)
        start = end
    ws.send(EndStreamingAudioHeader)
    
    voiceStart = False
    timeout = time.time() + 30  # 30 second timeout
    
    while time.time() < timeout:
        try:
            playStatus = ws.recv()
            logging.info(playStatus)
            
            # Handle both string and bytes responses
            if isinstance(playStatus, bytes):
                header = playStatus[:8].decode('utf-8')
                payload = playStatus[8:].decode('utf-8')
            else:
                header = playStatus[:8]
                payload = playStatus[8:]
            
            if header == PlayStatusHeader:
                if payload:  # Only process if there's actual payload
                    playStatusInfo = json.loads(payload)
                    if not voiceStart:
                        if playStatusInfo["type"] == PlayStatusVoiceStart:
                            voiceStart = True
                            logging.info("Voice started")
                    else:
                        if playStatusInfo["type"] == PlayStatusVoiceEnd:
                            logging.info("Voice ended")
                            return
        except json.JSONDecodeError:
            # Skip messages that aren't valid JSON
            continue
        except Exception as e:
            logging.warning(f"Error processing message: {e}")
            continue
    
    raise Exception("Timeout waiting for voice_end")


def close(ws: websocket.WebSocket):
    # 关播
    ws.send(CloseLiveHeader)


if __name__ == "__main__":
    try:
        ws = init()
        sendAudio(ws, "test.pcm")
        close(ws)
    except Exception as e:
        logging.error(e)
        logging.error(traceback.format_exc())

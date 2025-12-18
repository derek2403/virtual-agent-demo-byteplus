import time
import logging
import traceback
from test_avatar_live import init, sendAudio, close

# Use the same logging format
logging.basicConfig(format="%(asctime)s - %(levelname)s: %(message)s", level=logging.INFO)

def run_forever():
    """
    Runs the avatar audio loop endlessly.
    Automatically reconnects if the connection drops.
    """
    while True:
        ws = None
        try:
            logging.info(">>> Connecting to Avatar Service...")
            ws = init()
            
            loop_count = 0
            while True:
                loop_count += 1
                logging.info(f">>> Usage Loop #{loop_count}: Sending audio...")
                
                # reusing sendAudio from the original script
                # This function blocks until it receives 'voice_end' event
                sendAudio(ws, "test.pcm")
                
                logging.info(">>> Playback finished. Waiting 1s before next loop...")
                time.sleep(1) 
                
        except KeyboardInterrupt:
            logging.info("\n>>> User terminated the loop.")
            if ws: 
                try: close(ws)
                except: pass
            break
        except Exception as e:
            logging.error(f">>> Connection lost or error occurred: {e}")
            logging.info(">>> Reconnecting in 2 seconds...")
            if ws: 
                try: close(ws) 
                except: pass
            time.sleep(2)

if __name__ == "__main__":
    print("Starting endless avatar loop. Press Ctrl+C to stop.")
    run_forever()

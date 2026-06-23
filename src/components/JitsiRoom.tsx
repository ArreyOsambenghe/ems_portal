"use client";
import { JitsiMeeting } from "@jitsi/react-sdk";

interface Props {
  roomName: string;
  displayName: string;
  onEnd?: () => void;
  isTeacher?: boolean;
}

export default function JitsiRoom({ roomName, displayName, onEnd, isTeacher }: Props) {
  return (
    <div className="w-full h-[calc(100vh-220px)] min-h-175 rounded-lg overflow-hidden border border-border shadow-sm">
      <JitsiMeeting
        domain="meet.jit.si"
        roomName={roomName}
        configOverwrite={{
          startWithAudioMuted: true,
          startWithVideoMuted: false,
          prejoinPageEnabled: false,
          startAsModerator: isTeacher || false,
          resolution: 720,
          constraints: {
            video: {
              height: { ideal: 720, max: 1080, min: 180 },
              width: { ideal: 1280, max: 1920, min: 320 }
            }
          }
        }}
        interfaceConfigOverwrite={{
          TOOLBAR_BUTTONS: [
            "microphone", "camera", "closedcaptions",
            "desktop", "chat", "raisehand",
            "videoquality", "tileview", "hangup"
          ],
        }}
        userInfo={{ displayName, email: "" }}
        onReadyToClose={onEnd}
        getIFrameRef={(node) => { if (node) node.style.height = "100%"; }}
      />
    </div>
  );
}

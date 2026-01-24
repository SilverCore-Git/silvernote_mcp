import { io, Socket } from "socket.io-client";
import 'dotenv/config';

const useWSocket = (room: string) => {

    const socket: Socket = io(process.env.SNOTE_WS_URL, {
        path: "/socket.io/share",
        transports: ["websocket", "polling"],
        autoConnect: true
    });

    socket.on('connect', () => {
        socket.emit('join-room', room);
    });

    return {
        socket,
        Socket
    };

}


export default useWSocket;
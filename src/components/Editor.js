import React, { useEffect, useRef } from 'react';
import Codemirror from 'codemirror';
//SKIP_PREFLIGHT_CHECK=true yarn start
import 'codemirror/lib/codemirror.css';
import 'codemirror/mode/javascript/javascript';
import 'codemirror/theme/dracula.css';
import 'codemirror/addon/edit/closetag';
import 'codemirror/addon/edit/closebrackets';
// import { Socket } from 'socket.io';
import ACTIONS from '../Actions';

const Editor = ({ socketRef, roomId, onCodeChange }) => {
    const editorRef = useRef(null);

    useEffect(() => {
        async function init() {
            editorRef.current = Codemirror.fromTextArea(
                document.getElementById("realtimeEditor"), 
            {
                mode: { name: 'javascript', json: true},
                theme: 'dracula',
                autoCloseTags: true,
                autoCloseBrackets: true,
                lineNumbers: true,
            }
        );

        
        editorRef.current.on('change', (instance, changes) => {
            console.log('changes', changes);
            const origin = changes;
            const code = instance.getValue();
            onCodeChange(code);
            if(origin !== 'setValue') {         // && socketRef.current
                socketRef.current.emit(ACTIONS.CODE_CHANGE, {
                    roomId,
                    code,
                });
            };
        });
    };
        init();
    }, []);

    // useEffect(() => {
    //     if(socketRef.current){
    //         socketRef.current.on(ACTIONS.CODE_CHANGE, ({code}) => {
    //             if(code !== null) {
    //                 editorRef.current.setValue(code);
    //                 console.log(code);
    //             }
    //         });
    //     }
    // }, [socketRef.current]);

     useEffect(() => {
        if (!socketRef.current) return;

        const handleCodeChange = ({ code }) => {
            const currentCode = editorRef.current.getValue();
            if (code !== null && code !== currentCode) {
                editorRef.current.setValue(code);
            }
        };

        socketRef.current.on(ACTIONS.CODE_CHANGE, handleCodeChange);

        return () => {
            socketRef.current.off(ACTIONS.CODE_CHANGE, handleCodeChange);
        };
    }, [socketRef.current]);

  return <textarea id="realtimeEditor"></textarea>
};

export default Editor;
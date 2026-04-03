import '../styles/Neuro.css'
import { useEffect, useRef, useState } from "react"
import { ObjectDetector, FilesetResolver} from "@mediapipe/tasks-vision";
//`https://storage.googleapis.com/mediapipe-tasks/object_detector/efficientdet_lite0_uint8.tflite`

const Neuro = () => {
    const videoRef = useRef()
    const [responce, setResponce] = useState('');
    const [detector, setDetector] = useState()
    const [loading, setLoading] = useState(false);
    const videoEl = videoRef.current;

    useEffect(()=>{
        setLoading(true)
        const startDetection = async() => {
            const vision = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm");
            const objectDetector = await ObjectDetector.createFromOptions(vision, {
                baseOptions: {
                    modelAssetPath:'https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite',
                    delegate: "CPU"
                },
                scoreThreshold: 0.2,
                runningMode: "VIDEO"
                })
                setDetector(objectDetector)
            };
            startDetection();
        setLoading(false)
    }, [])

    let lastVideo = -1;
    const startPrediction = async() =>{
        if (videoEl && videoEl.currentTime !== lastVideo ){
            lastVideo = videoEl.currentTime
            const startTime = performance.now();
            if (ObjectDetector){
                const detectsData = detector.detectForVideo(videoEl, startTime)
                console.log(detectsData)
            }   
        }
        if (videoEl && videoEl.paused && !videoEl.ended){
            window.requestAnimationFrame(startPrediction);
        }
    }


    return(
        <div className="container">
            <div className="video-container">
                <video onPlay={startPrediction} ref={videoRef} src='./kunaev.mp4' width="800px" controls/>
            </div>
            <div className="dashboards-container">
                <div className="dashboard-container"></div>
                <div className="response-container">
                    {loading ? <p>Идет анализ</p> : <p></p>}
                </div>
            </div>
        </div>
    )

    
}

export default Neuro;
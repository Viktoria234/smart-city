import '../styles/Neuro.css'
import { useEffect, useRef, useState } from "react"
import { ObjectDetector, FilesetResolver} from "@mediapipe/tasks-vision";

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
                    modelAssetPath: `https://storage.googleapis.com/mediapipe-tasks/object_detector/efficientdet_lite0_uint8.tflite`,
                    delegate: "GPU"
                },
                scoreThreshold: 0.5,
                runningMode: "VIDEO"
                })
                setDetector(objectDetector)
            };
            startDetection();
        setLoading(false)
    }, [])

    //прописать саму логику обработки видео и вывода информации


    return(
        <div className="container">
            <div className="video-container">
                <video onPlay={startPrediction} ref={videoRef} src='./videoplayback.mp4' width="500px" controls/>
            </div>
            <div className="dashboards-container">
                <div className="dashboard-container"></div>
                <div className="response-container">
                    {loading ? <p>Идет анализ</p> : <p>Это совет от нейросети</p>}
                </div>
            </div>
        </div>
    )

    
}

export default Neuro;
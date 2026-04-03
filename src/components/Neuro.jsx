import '../styles/Neuro.css'
import { useEffect, useRef, useState } from "react"
import { ObjectDetector, FilesetResolver} from "@mediapipe/tasks-vision";
import Graphs from './Graphs';


const Neuro = () => {
    const videoRef = useRef()
    const [responce, setResponce] = useState([]);
    const [detector, setDetector] = useState()
    const lastSecondRef = useRef(-1)
    const [loading, setLoading] = useState(false);
    const videoEl = videoRef.current;

    useEffect(()=>{
        setLoading(true)
        const startDetection = async() => {
            const vision = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm");
            const objectDetector = await ObjectDetector.createFromOptions(vision, {
                baseOptions: {
                    modelAssetPath:'https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite',
                    delegate: "GPU"
                },
                scoreThreshold: 0.2,
                runningMode: "VIDEO"
                })
                setDetector(objectDetector)
            };
            startDetection();
        setLoading(false)
    }, [])

    const startPrediction = async() =>{
        if (videoEl && videoEl.currentTime !== lastSecondRef.current){
            if (Math.abs(videoEl.currentTime - lastSecondRef.current) >= 0.5){
                lastSecondRef.current = videoEl.currentTime;
            //дата из видео
            const areaTime = new Date(2026, 2, 4, 16, 46, 54)
            const detectionTime = areaTime.getTime() + (videoEl.currentTime * 1000)
            const realDetectionTime = new Date(detectionTime)
            const timeForGraph = realDetectionTime.toLocaleTimeString('ru-Ru', {hour:'2-digit', minute:"2-digit", second:'2-digit'})
            const startTime = performance.now();
            if (detector){
                const detectsData = detector.detectForVideo(videoEl, startTime)
                const carsDetected = detectsData.detections.filter(el => el.categories[0].categoryName.includes(['car', 'truck', 'bus', 'train'])).length
                const peopleDetected = detectsData.detections.filter(el => el.categories[0].categoryName == 'person').length
                setResponce(prev=>{
                    const newData = {
                        name: timeForGraph,
                        cars: carsDetected,
                        people: peopleDetected,
                    }
                    const limit = [...prev, newData].slice(-30)
                    return limit
                })}   
                console.log(responce)
            }
            }
            
            if (videoEl && videoEl.paused && !videoEl.ended){
                window.requestAnimationFrame(startPrediction);
            }
        }
        


    return(
        <div className="container">
            <div className="video-container">
                <video onPlay={startPrediction} ref={videoRef} src='./kunaev.mp4' width="500px" controls/>
            </div>
            <Graphs data ={responce}/>
            <div className="dashboards-container">
                <div className="dashboard-container"></div>
                <div className="response-container">
                </div>
            </div>
        </div>
    );
}
    

export default Neuro;
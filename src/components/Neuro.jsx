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
    const [recommend, setRecommend] = useState("Ожидание данных...")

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

    const analyzeTraffic = (data) => {
        if (data.length === 0) return "Ожидание потока данных...";
        
        const current = data[data.length - 1];
        const { cars, people } = current;

        if (cars > 7) {
            return "🔴 Внимание: Затор! Рекомендуется продлить фазу зеленого света для авто на 20 сек.";
        } else if (people > 5) {
            return "🚶 Пешеходы на переходе: Приоритет пешеходной фазе.";
        } else if (cars === 0 && people === 0) {
            return "🟡 Трасса пуста: Режим ожидания.";
        } else {
            return "🟢 Трафик в норме: Стандартный режим работы.";
        }
    };

    useEffect(() => {
        const advice = analyzeTraffic(responce);
        setRecommend(advice);
    }, [responce]);

    const startPrediction = async() =>{
        const videoEl = videoRef.current;
        if (videoEl && videoEl.currentTime !== lastSecondRef.current){
            if (Math.abs(videoEl.currentTime - lastSecondRef.current) >= 1){
                lastSecondRef.current = videoEl.currentTime;
            //дата из видео
            const areaTime = new Date(2026, 2, 4, 16, 46, 54)
            const detectionTime = areaTime.getTime() + (videoEl.currentTime * 1000)
            const realDetectionTime = new Date(detectionTime)
            const timeForGraph = realDetectionTime.toLocaleTimeString('ru-Ru', {hour:'2-digit', minute:"2-digit", second:'2-digit'})
            const startTime = performance.now();
            const detectsData = detector.detectForVideo(videoEl, startTime)
            if (detectsData && detectsData.detections){
                const checkingTypes = ['car', 'truck', 'bus', 'train']
                const carsDetected = detectsData.detections.filter(el => checkingTypes.includes(el.categories[0].categoryName)).length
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
            
            if (videoEl && !videoEl.paused && !videoEl.ended){
                window.requestAnimationFrame(startPrediction);
            }
        }


    return(
        <div className="container">
            <div className="video-container">
                <h2 style={{textAlign:"center"}}>Трасса Алматы-Конаев</h2>
                <video onPlay={startPrediction} ref={videoRef} src='./kunaev.mp4' width="1000px" controls/>
            </div>
            <div className="recommend-container" style={{
                    backgroundColor: '#f8f9fa',
                    borderLeft: '6px solid #007bff',
                    margin: '200px',
                    padding: '15px',
                    width:'50%',
                    marginBottom: '20px',
                    borderRadius: '4px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    textAlign:'left'
                 }}>
                <h4 style={{ margin: '0 0 10px 0', color: '#555' }}>Рекомендация умного светофора:</h4>
                <p style={{ fontSize: '1.1rem', fontWeight: '500', margin: 0 }}>
                    {loading ? "Загрузка нейросети..." : recommend}
                </p>
            </div>
            <Graphs data ={responce}/>
        </div>
    );
}
    

export default Neuro;
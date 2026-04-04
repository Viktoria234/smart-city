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
            if (Math.abs(videoEl.currentTime - lastSecondRef.current) >= 0.5){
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
                const peopleDetected = detectsData.detections.filter(el => el.categories[0].categoryName === 'person').length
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

    const getPeakTraffic = () => {
        if (responce.length === 0){
            return null
        } 
        return responce.reduce((max, current) => {
            return current.cars > max.cars ? current : max;
        })
    }

    const peakTraffic = getPeakTraffic();


    return(
        <div className="container">
            <h2 className='first-header'>Динамика движения в реальном времени</h2>
            <div className='info'>
                <p>По статистике, трасса Алматы — Конаев считается самой загруженной автомобильной дорогой в Казахстане, несмотря на её платный статус. В 2025 году по данному направлению проехало около 11,8 млн автомобилей, что делает её лидером по интенсивности трафика в стране. Использование данной трассы для обучения системы умного светофорного регулирования обосновано тем, что она представляет собой оптимальную среду для работы с реальными транспортными данными. Высокая и неравномерная нагрузка позволяет эффективно обучать алгоритмы таким функциям, как перераспределение транспортных потоков, сокращение времени ожидания и предотвращение эффекта «бутылочного горлышка».</p>
            </div>
            <div className='alerts'>
                <div className="recommend-container" style={{
                    backgroundColor: '#f8f9fa',
                    borderLeft: '6px solid #007bff',
                    margin: '50px 0 70px 0',
                    padding: '15px',
                    width:'80%',
                    marginBottom: '20px',
                    borderRadius: '4px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    textAlign:'left'
                 }}>
                <h4 style={{ margin: '0 0 10px 0', color: '#555' }}>Рекомендация умного светофора:</h4>
                <p style={{ fontSize: '16px', fontWeight: '500', margin: 0 }}>
                    {loading ? "Загрузка нейросети..." : recommend}
                </p>
                </div>
                {peakTraffic && (
                    <div className='recommend-container'><p>Пик траффика: {peakTraffic.cars} машин(ы) в {peakTraffic.name}</p></div>
                )}
            </div>
            <div className="video-container">
                <h2 style={{textAlign:"center"}}>Трасса Алматы-Конаев</h2>
                <video onPlay={startPrediction} ref={videoRef} src='./kunaev.mp4' width="70%" controls/>
            </div>
            <div style={{margin:'50px 0 10px 0',backgroundColor:'#2982e150', background:'linearl-gradient(135deg, #007bff 0%, #0056b3 100%)', width:'100%', textAlign:'center'}}><h2>Статистика траффика</h2></div>
            <Graphs data ={responce}/>
            
        </div>
    );
}
    

export default Neuro;
import React from "react";
import '../styles/Main.css'
import { useNavigate } from "react-router";


function Main() {
    const navigate = useNavigate()
    return(
        <div className="main">
            <div className="main-container">
                <h1>Система умный светофор</h1>
                <p>Проект по улучшению качества жизни и цифровизации города Алматы</p>
                <button onClick={()=> {navigate('/analysis')}} className="btn">Попробовать</button>
            </div>
        </div>
    )
}

export default Main;
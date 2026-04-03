import "./styles/Navigation.css"
import {BrowserRouter as Router, Route, Routes, Link} from "react-router-dom";
import { useState } from "react";
import Main from "./components/Main";
import Neuro from "./components/Neuro";
import Report from "./components/Report";

const AppRouter = () => {
    return(
        <Router>
            <div className="navigation">
                <div className="first-section"><img className="link-1" src='icon1.svg'/></div>
                <div className="second-section">
                    <Link className="link" to='/'>Главная</Link>
                    <Link className="link" to='/analys'>Анализ</Link>
                    <Link className="link" to='/report'>Прогноз</Link>
                </div>
            </div>
            <Routes>
                <Route path="/" element={<Main/>}/>
                <Route path='/analys' element={<Neuro/>}/>
                <Route path='/report' element={<Report/>}/>
            </Routes>
        </Router>
    )
}

export default AppRouter;
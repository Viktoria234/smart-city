import "./styles/Navigation.css"
import {BrowserRouter as Router, Route, Routes, Link} from "react-router-dom";
import { useState } from "react";
import Main from "./components/Main";
import Neuro from "./components/Neuro";

const AppRouter = () => {
    return(
        <Router>
            <div className="navigation">
                <div className="first-section"><img className="link-1" alt="logo" src='icon1.svg'/></div>
                <div className="second-section">
                    <Link className="link" to='/'>Главная</Link>
                    <Link className="link" to='/analysis'>Анализ</Link>
                </div>
            </div>
            <Routes>
                <Route path="/" element={<Main/>}/>
                <Route path='/analysis' element={<Neuro/>}/>
            </Routes>
        </Router>
    )
}

export default AppRouter;
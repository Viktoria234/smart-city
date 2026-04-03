import React from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { RechartsDevtools } from '@recharts/devtools';

const Graphs = ({data}) => {

    return(
        <>
        {data.length > 0 ? (
                <LineChart style={{margin:'50px 0 100px 0', width:'100%', maxWidth:'1200px', maxHeight: '70vh', aspectRatio:1.618}} 
                responsive data={data} margin={{top:20, right:10, left:10, bottom:20,}}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="gray" />
                    <XAxis dataKey="name" stroke="black" />
                    <YAxis width="auto" stroke="black" />
                    <Tooltip
                        cursor={{
                        stroke: 'red',
                        }}
                        contentStyle={{
                        backgroundColor: 'white',
                        borderColor: 'blue',
                        }}
                    />
                    <Legend />
                    <Line
                        type="monotone"
                        dataKey="cars"
                        stroke="blue"
                        dot={{
                        fill: 'white',
                        }}
                        activeDot={{ r: 7, stroke: 'blue' }}
                        isAnimationActive={true}
                        animationDuration={300}
                    />
                    <Line
                        type="monotone"
                        dataKey="people"
                        stroke="red"
                        dot={{
                        fill: 'white',
                        }}
                        activeDot={{ stroke: 'red' }}
                        isAnimationActive={true}
                        animationDuration={300}
                    />
                    <RechartsDevtools />
                </LineChart>
            
            
        ): (<p style={{padding:"123px", textAlign:"center"}}>Ожидание данных...</p>)}
        </>
        
    )
}

export default Graphs;
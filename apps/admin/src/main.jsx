import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import "./styles.css";

const pages=[["Seller verification","2 pending"],["Catalogue approvals","5 pending"],["Users & roles","48 active"],["Categories","20 departments"],["Homepage slots","12 configured"],["Disputes","1 open"]];
function App(){return <div className="admin"><aside><b>CartNest Admin</b><nav>{pages.map(([n])=> <Link key={n} to={`/${n.toLowerCase().replaceAll(" ","-")}`}>{n}</Link>)}</nav></aside><main><header><h1>Restricted marketplace console</h1><span>admin@cartnest.local</span></header><Routes><Route path="/" element={<Dashboard/>}/>{pages.map(([n,t])=>{const path=`/${n.toLowerCase().replaceAll(" ","-")}`;return <Route key={n} path={path} element={<section className="panel"><h2>{n}</h2><p>{t}</p><button>Approve selected</button><button>Reject with reason</button></section>}/>})}</Routes></main></div>}
function Dashboard(){return <section className="grid">{pages.map(([n,t])=> <Link className="card" key={n} to={`/${n.toLowerCase().replaceAll(" ","-")}`}><b>{n}</b><span>{t}</span></Link>)}</section>}
createRoot(document.getElementById("root")).render(<BrowserRouter><App/></BrowserRouter>);

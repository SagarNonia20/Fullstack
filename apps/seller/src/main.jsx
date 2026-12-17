import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import "./styles.css";

const sales=[{day:"Mon",value:24000},{day:"Tue",value:31000},{day:"Wed",value:27500},{day:"Thu",value:42000},{day:"Fri",value:38000},{day:"Sat",value:51000},{day:"Sun",value:46000}];

function Shell(){
 return <div className="seller-app"><aside><Link className="brand" to="/">CartNest <b>Seller</b></Link><nav><Link to="/">Dashboard</Link><Link to="/catalogue">Catalogue</Link><Link to="/orders">Orders</Link><Link to="/inventory">Inventory</Link><Link to="/promotions">Promotions</Link><Link to="/settlements">Settlements</Link></nav></aside><main><header><div><small>Store switcher</small><b>Aarav Electronics</b></div><span>Alerts 3</span></header><Routes><Route path="/" element={<Dashboard/>}/><Route path="/catalogue" element={<Catalogue/>}/><Route path="/orders" element={<Simple title="Order queue" text="2 orders awaiting dispatch"/>}/><Route path="/inventory" element={<Simple title="Inventory" text="SKU stock, reserves and restocking rules"/>}/><Route path="/promotions" element={<Simple title="Promotions" text="Create deals and sponsored campaigns"/>}/><Route path="/settlements" element={<Simple title="Settlements" text="Pending payout: ₹18,450"/>}/></Routes></main></div>;
}
function Dashboard(){
 return <><h1>Seller dashboard</h1><div className="metrics"><article><span>Sales today</span><b>₹51,000</b></article><article><span>Awaiting dispatch</span><b>2</b></article><article><span>Units sold</span><b>38</b></article><article><span>Returns</span><b>1</b></article></div><section className="chart"><h2>Stored sales events</h2><ResponsiveContainer width="100%" height={260}><LineChart data={sales}><XAxis dataKey="day"/><YAxis/><Tooltip/><Line type="monotone" dataKey="value" stroke="#f4a51c"/></LineChart></ResponsiveContainer></section><section className="checklist"><h2>Onboarding checklist</h2><label><input type="checkbox" checked readOnly/> Business details</label><label><input type="checkbox" checked readOnly/> GSTIN submitted</label><label><input type="checkbox"/> Bank payout setup</label></section></>;
}
function Catalogue(){
 return <><h1>Catalogue</h1><div className="toolbar"><button>+ Add product</button><button>Import CSV</button><button>Export</button></div><table><thead><tr><th>Product</th><th>SKU</th><th>Price</th><th>Stock</th><th>Status</th></tr></thead><tbody><tr><td>Nova Smartphone 128</td><td>MB-NOVA-128</td><td>₹18,499</td><td>12</td><td><select defaultValue="published"><option value="draft">Draft</option><option value="published">Published</option><option value="paused">Paused</option></select></td></tr></tbody></table></>;
}
function Simple({title,text}){return <><h1>{title}</h1><div className="empty">{text}</div></>}

createRoot(document.getElementById("root")).render(<BrowserRouter><Shell/></BrowserRouter>);

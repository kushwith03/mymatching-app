import { useMap } from 'react-leaflet';

export default function MapZoomControls() {
  const map = useMap();
  return (
    <div className="absolute bottom-10 right-6 z-[400] flex flex-col gap-2">
       <button 
         className="w-10 h-10 bg-white rounded-xl shadow-xl flex items-center justify-center text-[#064E3B] font-bold hover:bg-gray-50 border border-gray-100 transition-all active:scale-95" 
         onClick={() => map.zoomIn()}
       >
         +
       </button>
       <button 
         className="w-10 h-10 bg-white rounded-xl shadow-xl flex items-center justify-center text-[#064E3B] font-bold hover:bg-gray-50 border border-gray-100 transition-all active:scale-95" 
         onClick={() => map.zoomOut()}
       >
         -
       </button>
    </div>
  );
}

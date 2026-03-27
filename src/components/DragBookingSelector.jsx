import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Info } from 'lucide-react';
import toast from 'react-hot-toast';

const DragBookingSelector = ({ slots, onSelect }) => {
    const [selectedIds, setSelectedIds] = useState([]);
    const [isDragging, setIsDragging] = useState(false);

    // Group slots by time for the grid (assuming slots are sequential)
    // Simple 1D list for now as a POC

    const handleMouseDown = (id, available) => {
        if (!available) return;
        setIsDragging(true);
        setSelectedIds([id]);
    };

    const handleMouseEnter = (id, available) => {
        if (isDragging && available) {
            if (!selectedIds.includes(id)) {
                setSelectedIds(prev => [...prev].sort((a, b) => a - b).includes(id) ? prev : [...prev, id]);
                // Note: Real logic would fill gaps between start/end
            }
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
        onSelect(selectedIds);
    };

    useEffect(() => {
        const handleGlobalMouseUp = () => setIsDragging(false);
        window.addEventListener('mouseup', handleGlobalMouseUp);
        return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold flex items-center gap-2 underline decoration-primary/20">
                    <Info size={18} className="text-primary" /> Kéo thả để chọn khung giờ
                </h3>
                <div className="flex gap-4 text-xs">
                    <div className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-white/5 border border-white/10" /> Trống</div>
                    <div className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-primary" /> Đang chọn</div>
                    <div className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-dark-700 opacity-50" /> Đã đặt</div>
                </div>
            </div>

            <div
                className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3 select-none"
                onMouseLeave={() => setIsDragging(false)}
            >
                {slots.map((slot) => {
                    const isSelected = selectedIds.includes(slot.slotID);
                    const available = slot.isAvailable;

                    return (
                        <motion.div
                            key={slot.slotID}
                            whileHover={{ scale: available ? 1.05 : 1 }}
                            whileTap={{ scale: 0.95 }}
                            onMouseDown={() => handleMouseDown(slot.slotID, available)}
                            onMouseEnter={() => handleMouseEnter(slot.slotID, available)}
                            onMouseUp={handleMouseUp}
                            className={`
                relative h-20 rounded-2xl flex flex-col items-center justify-center border transition-all cursor-pointer
                ${!available ? 'bg-dark-900 border-white/5 opacity-40 cursor-not-allowed' :
                                    isSelected ? 'bg-primary text-black border-primary shadow-[0_0_20px_rgba(0,240,255,0.3)]' :
                                        'bg-white/5 border-white/10 hover:border-primary/50'}
              `}
                        >
                            <span className={`text-sm font-bold ${isSelected ? 'text-black' : 'text-gray-300'}`}>
                                {(slot.startTime || "00:00").slice(0, 5)}
                            </span>
                            <span className={`text-[10px] ${isSelected ? 'text-black/70' : 'text-gray-500'}`}>
                                - {(slot.endTime || "00:00").slice(0, 5)}
                            </span>

                            <AnimatePresence>
                                {isSelected && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        exit={{ scale: 0 }}
                                        className="absolute -top-1 -right-1 bg-white text-primary rounded-full p-0.5 shadow-lg"
                                    >
                                        <Check size={10} strokeWidth={4} />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    );
                })}
            </div>

            {selectedIds.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 glass rounded-2xl border-primary/20 flex justify-between items-center"
                >
                    <div>
                        <p className="text-sm text-gray-400">Đã chọn</p>
                        <p className="font-bold text-primary">{selectedIds.length} giờ</p>
                    </div>
                    <button
                        onClick={() => setSelectedIds([])}
                        className="text-xs text-red-400 hover:text-red-300 transition-colors"
                    >
                        Xóa chọn
                    </button>
                </motion.div>
            )}
        </div>
    );
};

export default DragBookingSelector;

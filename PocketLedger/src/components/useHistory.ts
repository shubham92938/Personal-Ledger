import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { listHistory } from '../database/database';
import { buildHistory } from '../services/history';
import { HistoryItem } from '../types';
export function useHistory(){
 const [items,setItems]=useState<HistoryItem[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const focused=useRef(false);const generation=useRef(0);
 const refresh=useCallback(async()=>{const request=++generation.current;try{const data=await listHistory();if(focused.current&&request===generation.current){setItems(buildHistory(data.transactions,data.loanActivity));setError('');}}catch(e){if(focused.current&&request===generation.current)setError(e instanceof Error?e.message:'Unable to load history.');}finally{if(focused.current&&request===generation.current)setLoading(false);}},[]);
 useFocusEffect(useCallback(()=>{focused.current=true;setLoading(true);void refresh();return()=>{focused.current=false;generation.current++;};},[refresh]));
 return {items,loading,error,refresh};
}

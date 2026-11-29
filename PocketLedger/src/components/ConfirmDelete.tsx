import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { colors as c } from '../constants/theme';
import { useLanguage } from '../localization/LanguageProvider';

type Props = {visible:boolean;title:string;message:string;busy:boolean;error?:string;onCancel:()=>void;onConfirm:()=>void};
/** Works on Android, iOS and the web, without relying on native alerts. */
export function ConfirmDelete({visible,title,message,busy,error,onCancel,onConfirm}:Props){
 const {t}=useLanguage();
 return <Modal visible={visible} transparent animationType="fade" onRequestClose={()=>{if(!busy)onCancel();}}>
  <View style={{flex:1,justifyContent:'center',padding:24,backgroundColor:'#000000AA'}}>
   <View accessibilityViewIsModal style={{backgroundColor:c.card,borderRadius:18,padding:20,gap:14}}>
    <Text accessibilityRole="header" style={{color:c.white,fontSize:19,fontWeight:'700'}}>{t(title)}</Text>
    <Text style={{color:c.muted,fontSize:14,lineHeight:21}}>{t(message)}</Text>
    {!!error&&<Text accessibilityRole="alert" style={{color:c.red,lineHeight:20}}>{t(error)}</Text>}
    <View style={{flexDirection:'row',gap:10,justifyContent:'flex-end'}}>
     <Pressable accessibilityRole="button" disabled={busy} onPress={onCancel} style={{padding:12,opacity:busy?.5:1}}><Text style={{color:c.white,fontWeight:'700'}}>{t('Cancel')}</Text></Pressable>
     <Pressable accessibilityRole="button" accessibilityState={{disabled:busy,busy}} disabled={busy} onPress={onConfirm} style={{backgroundColor:c.red,borderRadius:10,padding:12,opacity:busy?.5:1}}><Text style={{color:c.white,fontWeight:'700'}}>{t(busy?'Deleting…':'Delete')}</Text></Pressable>
    </View>
   </View>
  </View>
 </Modal>;
}

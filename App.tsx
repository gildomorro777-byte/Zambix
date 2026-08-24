import React, { useMemo, useState } from 'react';
import { Alert, Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { colors } from './src/theme';

type Tab = 'home' | 'explore' | 'create' | 'chat' | 'profile';
type Post = { id: string; user: string; avatar: string; text: string; image?: string; likes: number; liked: boolean; comments: number };

const initialPosts: Post[] = [
  { id: '1', user: 'zaambix', avatar: 'Z', text: 'Bem-vindo ao ZAAMBIX. Uma nova geração de conexão começa aqui.', likes: 128, liked: false, comments: 14 },
  { id: '2', user: 'criador', avatar: 'C', text: 'Seu conteúdo. Sua comunidade. Sua identidade.', likes: 76, liked: false, comments: 9 }
];

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const [posts, setPosts] = useState(initialPosts);
  const [caption, setCaption] = useState('');
  const [image, setImage] = useState<string | undefined>();

  const title = useMemo(() => ({ home: 'ZAAMBIX', explore: 'Explorar', create: 'Criar', chat: 'Mensagens', profile: 'Perfil' }[tab]), [tab]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  const publish = () => {
    if (!caption.trim() && !image) return Alert.alert('Crie algo', 'Adicione uma legenda ou uma foto.');
    setPosts(p => [{ id: Date.now().toString(), user: 'você', avatar: 'V', text: caption || 'Nova publicação no ZAAMBIX.', image, likes: 0, liked: false, comments: 0 }, ...p]);
    setCaption(''); setImage(undefined); setTab('home');
  };

  const like = (id: string) => setPosts(p => p.map(x => x.id === id ? { ...x, liked: !x.liked, likes: x.likes + (x.liked ? -1 : 1) } : x));

  return <SafeAreaView style={s.safe}>
    <StatusBar style="light" />
    <View style={s.header}><View><Text style={s.brand}>ZAAMBIX</Text><Text style={s.subtitle}>{title}</Text></View><Pressable style={s.iconBtn}><Ionicons name="notifications-outline" size={22} color={colors.text} /></Pressable></View>

    {tab === 'home' && <ScrollView contentContainerStyle={s.content}>{posts.map(p => <PostCard key={p.id} post={p} onLike={() => like(p.id)} />)}</ScrollView>}
    {tab === 'explore' && <ScrollView contentContainerStyle={s.content}><Text style={s.h1}>Descubra pessoas e ideias</Text><View style={s.search}><Ionicons name="search" size={20} color={colors.muted}/><TextInput placeholder="Pesquisar no ZAAMBIX" placeholderTextColor={colors.muted} style={s.searchInput}/></View><View style={s.grid}>{['IA','FOTO','VIAGEM','MÚSICA','NEGÓCIOS','CRIADORES'].map(x => <View key={x} style={s.topic}><Text style={s.topicText}>{x}</Text></View>)}</View></ScrollView>}
    {tab === 'create' && <ScrollView contentContainerStyle={s.content}><Text style={s.h1}>Criar publicação</Text><Pressable style={s.upload} onPress={pickImage}>{image ? <Image source={{ uri: image }} style={s.preview}/> : <><Ionicons name="images-outline" size={42} color={colors.accent}/><Text style={s.uploadText}>Escolher uma foto</Text><Text style={s.muted}>O ZAAMBIX Studio será conectado aqui.</Text></>}</Pressable><TextInput value={caption} onChangeText={setCaption} placeholder="O que você quer compartilhar?" placeholderTextColor={colors.muted} multiline style={s.caption}/><Pressable style={s.primary} onPress={publish}><Text style={s.primaryText}>Publicar</Text></Pressable></ScrollView>}
    {tab === 'chat' && <ScrollView contentContainerStyle={s.content}><Text style={s.h1}>Mensagens</Text>{['Equipe ZAAMBIX','Novos criadores','Amigos'].map((x,i)=><Pressable key={x} style={s.chatRow}><View style={s.avatar}><Text style={s.avatarText}>{x[0]}</Text></View><View><Text style={s.chatName}>{x}</Text><Text style={s.muted}>{i===0?'Em breve: chat em tempo real':'Comece uma conversa'}</Text></View></Pressable>)}</ScrollView>}
    {tab === 'profile' && <ScrollView contentContainerStyle={s.content}><View style={s.profileTop}><View style={s.bigAvatar}><Text style={s.bigAvatarText}>Z</Text></View><Text style={s.profileName}>Seu perfil</Text><Text style={s.muted}>@seuusuario</Text></View><View style={s.stats}><Stat n="0" t="Publicações"/><Stat n="0" t="Seguidores"/><Stat n="0" t="Seguindo"/></View><Pressable style={s.secondary}><Text style={s.secondaryText}>Editar perfil</Text></Pressable><Text style={s.h1}>ZAAMBIX Studio</Text><Text style={s.muted}>Editor profissional com IA: melhoria de qualidade, iluminação, retrato, composição, poses e ângulos.</Text></ScrollView>}

    <View style={s.nav}>{([['home','home-outline','Início'],['explore','compass-outline','Explorar'],['create','add-circle','Criar'],['chat','chatbubble-ellipses-outline','Chat'],['profile','person-outline','Perfil']] as const).map(([key,icon,label]) => <Pressable key={key} style={s.navItem} onPress={() => setTab(key)}><Ionicons name={icon as any} size={24} color={tab===key?colors.accent:colors.muted}/><Text style={[s.navText, tab===key && {color: colors.accent}]}>{label}</Text></Pressable>)}</View>
  </SafeAreaView>;
}

function PostCard({ post, onLike }: { post: Post; onLike: () => void }) { return <View style={s.post}><View style={s.postHead}><View style={s.avatar}><Text style={s.avatarText}>{post.avatar}</Text></View><View><Text style={s.user}>{post.user}</Text><Text style={s.muted}>agora</Text></View><Ionicons name="ellipsis-horizontal" size={20} color={colors.muted} style={{marginLeft:'auto'}}/></View><Text style={s.postText}>{post.text}</Text>{post.image && <Image source={{uri:post.image}} style={s.postImage}/>}<View style={s.actions}><Pressable onPress={onLike} style={s.action}><Ionicons name={post.liked?'heart':'heart-outline'} size={23} color={post.liked?colors.danger:colors.text}/><Text style={s.actionText}>{post.likes}</Text></Pressable><Pressable style={s.action}><Ionicons name="chatbubble-outline" size={22} color={colors.text}/><Text style={s.actionText}>{post.comments}</Text></Pressable><Pressable style={s.action}><Ionicons name="paper-plane-outline" size={22} color={colors.text}/></Pressable><Pressable style={{marginLeft:'auto'}}><Ionicons name="bookmark-outline" size={22} color={colors.text}/></Pressable></View></View> }
function Stat({n,t}:{n:string;t:string}) { return <View style={{alignItems:'center'}}><Text style={s.statN}>{n}</Text><Text style={s.muted}>{t}</Text></View> }

const s = StyleSheet.create({ safe:{flex:1,backgroundColor:colors.bg}, header:{paddingHorizontal:18,paddingTop:10,paddingBottom:12,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderBottomWidth:1,borderBottomColor:colors.line},brand:{fontSize:24,fontWeight:'900',letterSpacing:1,color:colors.text},subtitle:{fontSize:12,color:colors.muted,marginTop:2},iconBtn:{padding:8},content:{padding:16,paddingBottom:100},post:{backgroundColor:colors.card,borderRadius:18,padding:15,marginBottom:14,borderWidth:1,borderColor:colors.line},postHead:{flexDirection:'row',alignItems:'center',gap:10},avatar:{width:42,height:42,borderRadius:21,backgroundColor:colors.accent,alignItems:'center',justifyContent:'center'},avatarText:{color:'#fff',fontWeight:'800',fontSize:17},user:{color:colors.text,fontWeight:'800'},muted:{color:colors.muted,fontSize:12},postText:{color:colors.text,fontSize:15,lineHeight:22,marginVertical:14},postImage:{width:'100%',height:260,borderRadius:14,marginBottom:12},actions:{flexDirection:'row',alignItems:'center',gap:20},action:{flexDirection:'row',alignItems:'center',gap:5},actionText:{color:colors.text,fontSize:13},nav:{position:'absolute',bottom:0,left:0,right:0,height:74,backgroundColor:'#0B0E14',borderTopWidth:1,borderTopColor:colors.line,flexDirection:'row',justifyContent:'space-around',paddingTop:8},navItem:{alignItems:'center',width:'20%'},navText:{fontSize:10,color:colors.muted,marginTop:3},h1:{color:colors.text,fontSize:22,fontWeight:'800',marginBottom:16},search:{height:48,borderRadius:14,borderWidth:1,borderColor:colors.line,backgroundColor:colors.card,flexDirection:'row',alignItems:'center',paddingHorizontal:14,gap:8,marginBottom:18},searchInput:{flex:1,color:colors.text},grid:{flexDirection:'row',flexWrap:'wrap',gap:10},topic:{height:110,width:'47%',borderRadius:18,backgroundColor:colors.card2,alignItems:'center',justifyContent:'center'},topicText:{color:colors.text,fontWeight:'800'},upload:{height:300,borderRadius:20,borderWidth:1,borderColor:colors.line,backgroundColor:colors.card,alignItems:'center',justifyContent:'center',overflow:'hidden'},preview:{width:'100%',height:'100%'},uploadText:{color:colors.text,fontSize:16,fontWeight:'800',marginTop:10},caption:{marginTop:14,minHeight:110,borderRadius:16,backgroundColor:colors.card,color:colors.text,padding:14,textAlignVertical:'top'},primary:{backgroundColor:colors.accent,borderRadius:15,height:52,alignItems:'center',justifyContent:'center',marginTop:14},primaryText:{color:'#fff',fontWeight:'800',fontSize:16},secondary:{height:48,borderRadius:14,borderWidth:1,borderColor:colors.line,alignItems:'center',justifyContent:'center',marginVertical:18},secondaryText:{color:colors.text,fontWeight:'700'},profileTop:{alignItems:'center',paddingVertical:10},bigAvatar:{width:88,height:88,borderRadius:44,backgroundColor:colors.accent,alignItems:'center',justifyContent:'center'},bigAvatarText:{fontSize:34,fontWeight:'900',color:'#fff'},profileName:{color:colors.text,fontSize:22,fontWeight:'800',marginTop:12},stats:{flexDirection:'row',justifyContent:'space-around',marginTop:22,marginBottom:8},statN:{color:colors.text,fontSize:20,fontWeight:'800'},chatRow:{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:14,borderBottomWidth:1,borderBottomColor:colors.line},chatName:{color:colors.text,fontWeight:'700',fontSize:15}}

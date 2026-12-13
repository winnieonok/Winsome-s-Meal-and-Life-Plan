import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { ActivitySummary, isHealthKitAvailable, readTodayActivity, requestActivityAccess } from "@/health/healthkit";

const purple = "#76549B";

function Metric({ label, value, suffix = "" }: { label: string; value: string; suffix?: string }) {
  return <View style={styles.metric}><Text style={styles.metricLabel}>{label}</Text><Text style={styles.metricValue}>{value}<Text style={styles.metricSuffix}>{suffix}</Text></Text></View>;
}

export default function HomeScreen() {
  const [summary, setSummary] = useState<ActivitySummary | null>(null);
  const [connected, setConnected] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("Connect Apple Health to see your activity here.");

  const connect = useCallback(async () => {
    setBusy(true);
    try {
      if (!isHealthKitAvailable()) throw new Error("Apple Health requires a supported iPhone and a HealthKit-enabled app build.");
      await requestActivityAccess();
      setSummary(await readTodayActivity());
      setConnected(true);
      setMessage("Your selected activity data has been read from Apple Health on this iPhone.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not read Apple Health data.");
    } finally {
      setBusy(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    setBusy(true);
    try { setSummary(await readTodayActivity()); setMessage("Activity refreshed from Apple Health."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not refresh activity."); }
    finally { setBusy(false); }
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.eyebrow}>YOUR PERSONAL WELLNESS COMPANION</Text>
        <Text style={styles.title}>Winsome in Bloom</Text>
        <Text style={styles.subtitle}>A gentler way to notice your progress.</Text>
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Your activity, in one place</Text>
          <Text style={styles.heroText}>Connect Apple Health to bring your steps, movement and workouts into your wellness garden.</Text>
          <Pressable accessibilityRole="button" onPress={connect} disabled={busy} style={styles.primary}>
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>{connected ? "Reconnect Apple Health" : "Connect Apple Health"}</Text>}
          </Pressable>
          {connected && <Pressable accessibilityRole="button" onPress={refresh} disabled={busy} style={styles.secondary}><Text style={styles.secondaryText}>Refresh today's activity</Text></Pressable>}
        </View>
        <Text style={styles.section}>Today's activity</Text>
        <View style={styles.metrics}>
          <Metric label="Steps" value={summary ? Math.round(summary.steps).toLocaleString() : "—"} />
          <Metric label="Active energy" value={summary ? Math.round(summary.activeEnergyKcal).toLocaleString() : "—"} suffix=" kcal" />
          <Metric label="Exercise" value={summary ? String(Math.round(summary.exerciseMinutes)) : "—"} suffix=" min" />
          <Metric label="Walking distance" value={summary ? (summary.walkingRunningMetres / 1000).toFixed(2) : "—"} suffix=" km" />
        </View>
        <Text style={styles.section}>Today's workouts</Text>
        <View style={styles.card}>
          {summary?.workouts.length ? summary.workouts.map(workout => <View key={workout.id} style={styles.workout}><View style={styles.dot}/><View style={{flex:1}}><Text style={styles.workoutTitle}>{workout.activity}</Text><Text style={styles.muted}>{workout.durationMinutes} minutes · {new Date(workout.startedAt).toLocaleTimeString([], {hour:"numeric",minute:"2-digit"})}</Text></View></View>) : <Text style={styles.muted}>{summary ? "No workouts recorded today yet." : "Your workouts will appear here after connecting Apple Health."}</Text>}
        </View>
        <View style={styles.notice}><Text style={styles.noticeText}>{message}</Text></View>
        <Text style={styles.footer}>Eat well. Move joyfully. Live beautifully. ♡</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:"#FBF8FE"}, container:{padding:22,paddingBottom:44},
  eyebrow:{color:purple,fontSize:10,letterSpacing:2,fontWeight:"700",marginTop:16},
  title:{color:"#3E2D50",fontSize:32,marginTop:8,fontFamily:"Georgia"},
  subtitle:{color:"#766A80",fontSize:15,marginTop:6},
  hero:{backgroundColor:"#F0E8F8",borderRadius:24,padding:20,marginTop:26},
  heroTitle:{color:"#49365E",fontSize:21,fontWeight:"700"},
  heroText:{color:"#685A76",fontSize:14,lineHeight:21,marginTop:8},
  primary:{backgroundColor:purple,padding:15,borderRadius:14,alignItems:"center",marginTop:18},
  primaryText:{color:"#fff",fontSize:15,fontWeight:"700"},
  secondary:{borderColor:purple,borderWidth:1,padding:13,borderRadius:14,alignItems:"center",marginTop:10},
  secondaryText:{color:purple,fontSize:14,fontWeight:"700"},
  section:{color:"#49365E",fontSize:19,fontWeight:"700",marginTop:25,marginBottom:12},
  metrics:{flexDirection:"row",flexWrap:"wrap",gap:10},
  metric:{width:"48%",backgroundColor:"#fff",borderRadius:18,padding:16,borderWidth:1,borderColor:"#E9E0F1"},
  metricLabel:{color:"#82758E",fontSize:12},metricValue:{color:"#4C3764",fontSize:25,fontWeight:"700",marginTop:7},
  metricSuffix:{fontSize:12,fontWeight:"500"},
  card:{backgroundColor:"#fff",borderRadius:18,borderWidth:1,borderColor:"#E9E0F1",padding:16},
  workout:{flexDirection:"row",alignItems:"center",gap:12,paddingVertical:9},dot:{width:10,height:10,borderRadius:5,backgroundColor:"#B99AD7"},
  workoutTitle:{color:"#49365E",fontWeight:"700",fontSize:14},muted:{color:"#82758E",fontSize:12,lineHeight:19},
  notice:{backgroundColor:"#F1EBF7",borderRadius:12,padding:12,marginTop:18},noticeText:{color:"#665477",fontSize:12,lineHeight:18},
  footer:{color:purple,textAlign:"center",fontSize:13,fontStyle:"italic",marginTop:28}
});
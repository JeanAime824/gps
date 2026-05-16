package com.example.gpstracker

import android.Manifest
import android.content.*
import android.content.pm.PackageManager
import android.os.Bundle
import android.provider.Settings
import android.widget.Button
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat

class MainActivity : AppCompatActivity() {

    private lateinit var statusText: TextView
    private lateinit var lastPositionText: TextView
    private lateinit var toggleButton: Button
    private var isTracking = false

    private val receiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            val lat = intent?.getDoubleExtra("lat", 0.0)
            val lng = intent?.getDoubleExtra("lng", 0.0)
            lastPositionText.text = "Dernière position : $lat, $lng"
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        statusText = findViewById(R.id.statusText)
        lastPositionText = findViewById(R.id.lastPositionText)
        toggleButton = findViewById(R.id.toggleButton)

        val androidId = Settings.Secure.getString(contentResolver, Settings.Secure.ANDROID_ID)
        findViewById<TextView>(R.id.deviceIdText).text = "ID: $androidId"

        requestPermissions()
        registerReceiver(receiver, IntentFilter("GPS_UPDATE"))

        toggleButton.setOnClickListener {
            if (isTracking) {
                stopTracking()
            } else {
                startTracking()
            }
        }
    }

    private fun startTracking() {
        startService(Intent(this, TrackingService::class.java))
        isTracking = true
        toggleButton.text = "Désactiver le suivi"
        statusText.text = "Statut : Activé"
    }

    private fun stopTracking() {
        stopService(Intent(this, TrackingService::class.java))
        isTracking = false
        toggleButton.text = "Activer le suivi"
        statusText.text = "Statut : Désactivé"
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == 1) {
            if (grantResults.isNotEmpty() && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                statusText.text = "Permissions accordées. Prêt."
            } else {
                statusText.text = "Permissions refusées. Le suivi ne fonctionnera pas."
            }
        }
    }

    private fun requestPermissions() {
        val permissions = mutableListOf(
            Manifest.permission.ACCESS_FINE_LOCATION,
            Manifest.permission.READ_PHONE_STATE,
            Manifest.permission.ACCESS_BACKGROUND_LOCATION
        )
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.TIRAMISU) {
            permissions.add(Manifest.permission.POST_NOTIFICATIONS)
        }
        if (ActivityCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(this, permissions.toTypedArray(), 1)
        }
    }
}

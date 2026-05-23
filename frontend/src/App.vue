<template>
  <div class="layout">
    <aside class="sidebar">
      <div class="sidebar-logo">
        <span>💼</span> JobAssist AI
      </div>
      <nav>
        <router-link to="/">🏠 Dashboard</router-link>
        <router-link to="/resumes">📄 Resumes</router-link>
        <router-link to="/analyze">🔍 Analyze Job</router-link>
        <router-link to="/applications">📋 Applications</router-link>
        <router-link to="/logs">🔎 Logs</router-link>
      </nav>
    </aside>
    <main class="main">
      <router-view />
    </main>
  </div>
</template>

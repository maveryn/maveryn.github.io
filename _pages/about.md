---
layout: about
title: About
permalink: /
subtitle: PhD Candidate at Rochester Institute of Technology
social: false

announcements:
  enabled: false
  scrollable: true
  limit: 5

latest_posts:
  enabled: false
  scrollable: true
  limit: 3
---

I am Tanvir, a PhD candidate at Rochester Institute of Technology working on reasoning in language
and vision-language models, with a particular focus on reinforcement learning with verifiable
rewards. My research studies when these systems genuinely acquire new reasoning ability versus when
they rely on shortcuts, semantic priors, or reward-driven heuristics, spanning multimodal
benchmarks, self-play, and structured real-world domains such as cyber threat intelligence. More
broadly, I am interested in building robust AI systems that can reason reliably under distribution
shift and in high-stakes settings. Looking ahead, I am especially interested in world models and in
how language, vision, and action can be integrated into more grounded reasoning systems; if you
would like to collaborate, feel free to email me.

<section class="trace-feature" aria-labelledby="trace-feature-title">
  <a class="trace-feature__visual" href="https://maveryn.github.io/trace/">
    <img
      src="{{ '/assets/img/projects/trace-domain-montage.png' | relative_url }}"
      alt="Examples from Trace across charts, games, geometry, graphs, icons, illustrations, pages, physics, puzzles, symbolic reasoning, and 3D scenes"
      width="1512"
      height="778"
      decoding="async"
    >
  </a>
  <div class="trace-feature__content">
    <p class="trace-feature__eyebrow">Featured Project</p>
    <h2 id="trace-feature-title">
      <a href="https://maveryn.github.io/trace/">Trace</a>
    </h2>
    <p class="trace-feature__subtitle">A Taxonomy-Guided Environment for Multidomain Visual Reasoning</p>
    <p>
      Trace is a procedural environment for broad, reproducible visual-reasoning training and
      evaluation. It generates images, questions, answers, and answer checks from the same
      underlying task state.
    </p>
    <ul class="trace-feature__metrics" aria-label="Trace project scale">
      <li><strong>1,000</strong> tasks</li>
      <li><strong>277</strong> scene grammars</li>
      <li><strong>11</strong> visual domains</li>
    </ul>
    <p class="trace-feature__result-intro">
      RLVR training with 64K Trace examples improved Qwen2.5-VL at both model scales across 24
      external benchmarks.
    </p>
    <table class="trace-feature__results" aria-label="Trace results across 24 external benchmarks">
      <thead>
        <tr>
          <th scope="col">Model</th>
          <th scope="col">Base</th>
          <th scope="col">Trace RLVR</th>
          <th scope="col">Gain</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">3B</th>
          <td>39.34</td>
          <td>42.85</td>
          <td>+3.51</td>
        </tr>
        <tr>
          <th scope="row">7B</th>
          <td>47.93</td>
          <td>51.99</td>
          <td>+4.06</td>
        </tr>
      </tbody>
    </table>
    <div class="trace-feature__links">
      <a class="link-chip trace-feature__primary-link" href="https://maveryn.github.io/trace/">Project Page</a>
      <a class="link-chip" href="https://arxiv.org/abs/2607.19790">Paper</a>
      <a class="link-chip" href="https://github.com/maveryn/trace">Code</a>
    </div>
  </div>
</section>

<p class="link-cluster">
  <a class="link-chip" href="/bluelens/">BlueLens · Security investigations</a>
  <a class="link-chip" href="/minerva-tmlr/">Minerva · Threat intelligence</a>
</p>

## Research Interests

<div class="focus-grid">
  <span class="focus-pill">Reasoning</span>
  <span class="focus-pill">Reinforcement Learning with Verifiable Rewards</span>
  <span class="focus-pill">Large Language Models</span>
  <span class="focus-pill">Vision-Language Models</span>
  <span class="focus-pill">Benchmarking and Evaluation</span>
  <span class="focus-pill">Robustness and Generalization</span>
  <span class="focus-pill">World Models</span>
  <span class="focus-pill">Cyber Threat Intelligence</span>
</div>

## Connect

<p class="link-cluster">
  <a class="link-chip" href="https://github.com/maveryn">GitHub</a>
  <a class="link-chip" href="https://scholar.google.com/citations?user=EjbYMI0AAAAJ&hl=en&authuser=1">Google Scholar</a>
  <a class="link-chip" href="https://www.linkedin.com/in/maveryn/">LinkedIn</a>
  <a class="link-chip" href="https://stackoverflow.com/users/5131287/anathaatma">Stack Overflow</a>
</p>

<p class="small-note">Email: tanvirul.alam.research [at] gmail [dot] com</p>

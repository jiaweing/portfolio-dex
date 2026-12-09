---
title: "Serverless is Kubernetes as a service"
date: "2026-03-25T13:17:00.000+08:00"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: []
---

You've probably heard the debate framed as a choice: serverless or Kubernetes. Pick one. But serverless isn't an alternative to Kubernetes. It's Kubernetes, packaged as a service you don't have to operate.
Under the hood, the abstraction layers that make serverless feel effortless are mostly built on Kubernetes primitives. The industry spent a decade building the most powerful container orchestration system ever made, then spent the next few years figuring out how to hide it from developers.
## The abstraction stack
Here's what happens when you deploy a function to a serverless platform. When you push code to AWS Lambda, Google Cloud Run, or Azure Container Apps, the platform takes your code, wraps it in a container (or something container-like), schedules it onto compute infrastructure, handles networking and routing, scales it up and down based on demand, and tears it down when it's idle. That's container orchestration. That's what Kubernetes does.
The difference is who operates it. With Kubernetes, you do. With serverless, the cloud provider does. The underlying machinery is similar, and often literally the same.
## Kubernetes under the hood
The architectural lineage is well-documented.
Google Cloud Run is built on Knative, an open-source serverless framework that runs natively on Kubernetes. Knative extends Kubernetes with higher-level abstractions for serving and eventing, handling auto-scaling (including scale-to-zero), traffic splitting, and revision management. Cloud Run is essentially a fully managed Knative deployment where Google operates the Kubernetes cluster for you. The Knative documentation describes it plainly: "Knative is a Kubernetes-based platform that provides a complete set of middleware components for building, deploying, and managing modern serverless workloads."
AWS Fargate takes a similar approach from a different angle. EKS on Fargate lets you run Kubernetes pods without managing the underlying nodes. Fargate provisions right-sized compute for each pod on demand, abstracting away the server layer entirely. You write standard Kubernetes manifests, and Fargate handles the infrastructure. It's serverless Kubernetes, not serverless instead of Kubernetes.
Azure Container Apps is built on Kubernetes and uses KEDA (Kubernetes Event-Driven Autoscaling) and Envoy for scaling and traffic management. Microsoft doesn't hide this. It documents the Kubernetes foundation openly. The serverless experience is a managed layer on top of familiar orchestration primitives.
Even platforms that don't expose Kubernetes directly tend to reinvent its core concepts internally: container scheduling, health checking, rolling deployments, service discovery, and auto-scaling. The patterns are the same whether you call them pods or functions.
## What serverless actually abstracts away
If serverless is Kubernetes underneath, what are you paying for when you choose it? Operational complexity.
Running Kubernetes well is hard. The concepts aren't hard, but the operational surface area is enormous. Cluster upgrades, node pool management, networking policies, ingress configuration, certificate rotation, resource quotas, monitoring, log aggregation, security patching. Kubernetes gives you control over all of these. But most application teams don't want that control. They want to deploy code and have it work.
Serverless platforms take the Kubernetes machinery and make a trade: you give up fine-grained control, and in return, you get a much simpler operational model. No clusters to provision. No nodes to patch. No capacity planning. No YAML files (usually). The platform handles scheduling, scaling, networking, and lifecycle management. You bring a container or a function, and the platform does the rest.
This is the same trade-off pattern we've seen throughout computing history. Managed databases are databases as a service, you give up control over storage engines and replication topology in exchange for not having to operate them. Managed Kubernetes services like EKS and GKE already moved partway along this spectrum by managing the control plane for you. Serverless just pushes the abstraction further, managing the data plane too.
## The convergence is accelerating
The line between serverless and Kubernetes has been blurring for years.
Knative brought serverless semantics (scale-to-zero, event-driven invocation, revision-based deployments) directly into the Kubernetes API. You can run Knative on any conformant Kubernetes cluster, which means you can have the serverless developer experience without leaving the Kubernetes ecosystem.
KEDA does something similar for event-driven scaling. It plugs into Kubernetes' Horizontal Pod Autoscaler and adds support for scaling based on external event sources like message queues, databases, and HTTP traffic. The result is serverless-style auto-scaling within a standard Kubernetes deployment.
OpenFaaS, Fission, and Kubeless all provide function-as-a-service interfaces on top of Kubernetes. They abstract away the pod and deployment layer, letting developers think in terms of functions while Kubernetes handles the heavy lifting underneath.
From the other direction, serverless platforms are increasingly adopting Kubernetes concepts. Cloud Run now supports services, jobs, and multi-container deployments. AWS Lambda supports container images up to 10 GB. The "function" model is expanding toward general-purpose container execution, which is exactly what Kubernetes was designed for.
It's a spectrum, not a binary choice. At one end, you have raw Kubernetes where you manage everything. At the other, fully managed serverless where you manage nothing but the code. In between, there's a growing range of options: managed Kubernetes (EKS, GKE, AKS), Kubernetes with serverless add-ons (Knative, KEDA), serverless containers (Cloud Run, Fargate), and pure functions (Lambda, Cloud Functions). Every point on this spectrum is running container orchestration. The only variable is how much of it you see.

```mermaid
flowchart LR
    A["Raw Kubernetes"] --> B["Managed Kubernetes<br/>EKS, GKE, AKS"]
    B --> C["Kubernetes with add-ons<br/>Knative, KEDA"]
    C --> D["Serverless containers<br/>Cloud Run, Fargate"]
    D --> E["Pure functions<br/>Lambda, Cloud Functions"]
```
## Why framing matters
The framing changes how you make decisions. If you think serverless and Kubernetes are fundamentally different things, you end up with artificial debates about which one to choose. Teams split into camps. Architects draw lines in the sand. Organizations adopt one model and avoid the other, even when a mixed approach would serve them better.
If you recognize that serverless is a managed abstraction over the same orchestration primitives, the conversation shifts. The question stops being "serverless or Kubernetes" and starts being "how much of the orchestration stack do we want to operate ourselves?"
For a startup shipping its first product, the answer is probably "none of it." Use Cloud Run or Lambda. Don't think about clusters. Ship code.
For a platform team at a large enterprise with specific compliance, networking, or multi-cloud requirements, the answer might be "most of it." Run your own clusters, customize the networking layer, and build internal platforms on top.
For many teams, the answer is somewhere in the middle. Maybe you run Kubernetes for your core services but use serverless for event-driven workloads, background jobs, and API endpoints that don't justify the operational overhead of a full deployment.
These aren't different technologies. They're different points on the same abstraction curve.
## The cost of the abstraction
No abstraction is free.
Cold starts remain a real concern for latency-sensitive workloads. When a serverless platform scales from zero, there's an unavoidable delay while it provisions a container, loads your code, and initializes the runtime. Kubernetes deployments that maintain running replicas don't have this problem.
Vendor lock-in is worse with serverless. A Kubernetes deployment is relatively portable across cloud providers. A Lambda function deeply integrated with API Gateway, DynamoDB, and Step Functions is not. The more you lean into a provider's serverless ecosystem, the harder it becomes to move.
Cost predictability can be challenging. Kubernetes clusters have relatively predictable costs because you're paying for reserved compute. Serverless billing is usage-based, which is great when traffic is low but can surprise you when it spikes. At sustained high throughput, serverless often costs more than equivalent Kubernetes infrastructure.
Observability and debugging are harder in serverless environments. Distributed tracing across dozens of functions invoked by event triggers is more complex than tracing requests through a set of long-running services. The ephemeral nature of serverless compute makes traditional debugging approaches (attach a debugger, inspect the process) impossible.
These aren't reasons to avoid serverless. They're what you trade for a higher level of abstraction.
## Start with the question
When someone asks whether to use serverless or Kubernetes, reframe it. You're already using Kubernetes, or something that looks almost exactly like it. The real question is whether you want to operate it yourself or let someone else do it for you.
For most workloads, most of the time, the answer is to let someone else do it. Serverless platforms have gotten good at hiding container orchestration. The developer experience is better, the operational burden is lower, and the cost model works for most use cases.
But when you hit the edges, when you need custom networking, GPU scheduling, specific kernel configurations, or complete control over the deployment pipeline, you're not switching to a different technology. You're just peeling back the abstraction and operating the same machinery yourself.
Serverless isn't post-Kubernetes. It's Kubernetes with the rough edges sanded down and the operational complexity tucked away. As the platforms converge, the distinction will matter less. What matters is whether your code runs reliably, scales efficiently, and doesn't wake anyone up at 3 AM.
## References
1. Knative Technical Overview, Knative Documentation ([https://knative.dev/docs/](https://knative.dev/docs/))
2. "Cloud Run and Knative: What is the relationship between the two," Vincent Ledan, Google Cloud Community on Medium ([https://medium.com/google-cloud/cloud-run-et-knative-cest-quoi-le-rapport-77495fb3e909](https://medium.com/google-cloud/cloud-run-et-knative-cest-quoi-le-rapport-77495fb3e909))
3. "Simplify compute management with AWS Fargate," Amazon EKS Documentation ([https://docs.aws.amazon.com/eks/latest/userguide/fargate.html](https://docs.aws.amazon.com/eks/latest/userguide/fargate.html))
4. "EKS on Fargate: A Serverless Container Journey," Tharindu Dilhara, AWS Builder Center ([https://builder.aws.com/content/34bXJzJLhBtnxMj6t4PKH2FzPZz/eks-on-fargate-a-serverless-container-journey](https://builder.aws.com/content/34bXJzJLhBtnxMj6t4PKH2FzPZz/eks-on-fargate-a-serverless-container-journey))
5. "Serverless Computing in Kubernetes: A Developer's Guide," AWS Builders on DEV Community ([https://dev.to/aws-builders/serverless-computing-in-kubernetes-a-developers-guide-2c2n](https://dev.to/aws-builders/serverless-computing-in-kubernetes-a-developers-guide-2c2n))
6. "6 Serverless Frameworks on Kubernetes You Need to Know," Appvia Blog ([https://www.appvia.io/blog/serverless-on-kubernetes](https://www.appvia.io/blog/serverless-on-kubernetes))
7. "Serverless and Kubernetes: 6 Key Differences and How to Choose," Lumigo ([https://lumigo.io/serverless-monitoring/serverless-and-kubernetes-key-differences-and-using-them-together/](https://lumigo.io/serverless-monitoring/serverless-and-kubernetes-key-differences-and-using-them-together/))
8. "Serverless on Kubernetes: How it works and 4 tools to get started," Instaclustr ([https://www.instaclustr.com/education/data-architecture/serverless-on-kubernetes-how-it-works-and-4-tools-to-get-started/](https://www.instaclustr.com/education/data-architecture/serverless-on-kubernetes-how-it-works-and-4-tools-to-get-started/))
9. "Kubernetes vs. Serverless: When to Choose Which?," Bravin Wasike, Simple Talk ([https://www.red-gate.com/simple-talk/?p=105147](https://www.red-gate.com/simple-talk/?p=105147))
10. Knative Offerings, Knative Documentation ([https://knative.dev/docs/install/knative-offerings/](https://knative.dev/docs/install/knative-offerings/))

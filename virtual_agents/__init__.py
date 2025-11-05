"""
Virtual Agents Package

This package contains virtual agents for patient communication and education.
Designed to be modular and ready for voice API integration.

@module virtual_agents
"""

from virtual_agents.pre_post_procedure_agent import PrePostProcedureAgent
from virtual_agents.eye_lens_agent import EyeLensAgent

__all__ = ["PrePostProcedureAgent", "EyeLensAgent"]

